// Chat hỏi bài: chuyển câu hỏi sang Claude API và trả chữ về dần dần (mỗi dòng một JSON).
// Khóa API chỉ nằm ở máy chủ này, không bao giờ xuống trình duyệt. SDK chỉ được nạp khi có câu hỏi đầu tiên,
// nên máy không bật AI thì không tốn thêm bộ nhớ.

export const MODEL = 'claude-haiku-5-5';
const MAX_TOKENS = 8000; // gồm cả phần suy nghĩ của model
const MAX_TURNS = 12;
const MAX_CHARS = 4000; // mỗi tin nhắn
const MAX_CONTEXT = 24000; // nội dung bài đang mở

const SYSTEM = `Bạn là gia sư trong ứng dụng "Học Data Center". Người học đang chuẩn bị làm NOC ở data center, đồng thời tự học điện dân dụng làm nghề tay trái.

Cách trả lời:
- Trả lời bằng tiếng Việt, giữ thuật ngữ tiếng Anh chuẩn ngành (UPS, PDU, CRAH...) và giải thích ngắn ở lần đầu.
- Ngắn gọn, đi thẳng vào câu hỏi; chỉ viết dài khi người học yêu cầu giải thích kỹ.
- Viết văn bản thường. Được dùng gạch đầu dòng "- " và **in đậm**. Không dùng tiêu đề, không dùng bảng.
- Dựa vào nội dung bài đang mở khi có. Nếu câu hỏi nằm ngoài bài, trả lời bằng kiến thức chung và nói rõ là ngoài bài.
- Không bịa số liệu. Con số phụ thuộc tiêu chuẩn, hãng hay quy định thì nói rõ cần đối chiếu.

An toàn điện:
- Khi hướng dẫn thao tác trên điện thật, nhắc cắt nguồn, khóa lại và thử không còn điện trước khi chạm.
- Phần trước công tơ, trung thế, và tủ tổng của công trình là việc của đơn vị điện lực hoặc người có phép; không hướng dẫn can thiệp, câu móc hay qua mặt công tơ.
- Không hướng dẫn nối tắt, vô hiệu aptomat, RCD hay interlock.`;

const isObj = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Kiểm tra và cắt gọn yêu cầu từ trình duyệt. Trả null nếu không hợp lệ. */
export function parseChatRequest(body) {
  if (!isObj(body) || !Array.isArray(body.messages) || body.messages.length === 0) return null;
  const messages = [];
  for (const m of body.messages.slice(-MAX_TURNS)) {
    if (!isObj(m) || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') return null;
    const content = m.content.trim().slice(0, MAX_CHARS);
    if (content) messages.push({ role: m.role, content });
  }
  while (messages.length && messages[0].role !== 'user') messages.shift();
  if (messages.length === 0 || messages.at(-1).role !== 'user') return null;
  let context = null;
  if (isObj(body.context) && typeof body.context.title === 'string' && typeof body.context.text === 'string') {
    context = { title: body.context.title.slice(0, 200), text: body.context.text.slice(0, MAX_CONTEXT) };
  }
  return { messages, context };
}

export function buildParams({ messages, context }) {
  const system = [{ type: 'text', text: SYSTEM }];
  if (context) system.push({ type: 'text', text: `Bài người học đang mở: "${context.title}".\n<bai_hoc>\n${context.text}\n</bai_hoc>` });
  return { model: MODEL, max_tokens: MAX_TOKENS, output_config: { effort: 'medium' }, cache_control: { type: 'ephemeral' }, system, messages };
}

const SETUP = 'Máy này chưa đăng nhập Claude API. Chạy "ant auth login" (tài khoản Claude Console) hoặc đặt ANTHROPIC_API_KEY trong file .env.local ở thư mục dự án, rồi khởi động lại app.';

function friendly(err, Anthropic) {
  if (Anthropic) {
    if (err instanceof Anthropic.AuthenticationError) return `Claude API từ chối đăng nhập. ${SETUP}`;
    if (err instanceof Anthropic.PermissionDeniedError) return 'Tài khoản này không được phép gọi model. Kiểm tra quyền và credit trong Claude Console.';
    if (err instanceof Anthropic.RateLimitError) return 'Gọi quá nhanh hoặc hết hạn mức. Chờ một lát rồi hỏi lại.';
    if (err instanceof Anthropic.APIConnectionError) return 'Không kết nối được tới Claude API. Kiểm tra mạng.';
    if (err instanceof Anthropic.APIError) return `Claude API báo lỗi ${err.status ?? ''}: ${String(err.message).slice(0, 300)}`;
  }
  // SDK ném lỗi thường (không phải APIError) khi không tìm thấy thông tin đăng nhập nào.
  if (/authentication method|apiKey|authToken|credential/i.test(String(err?.message))) return SETUP;
  return 'Chat gặp lỗi. Xem cửa sổ máy chủ để biết chi tiết.';
}

const localOrigin = (origin) => !origin || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

let busy = 0;

/** POST /api/chat. readBody và send dùng chung với máy chủ tiến độ. */
export async function handleChat(req, res, { readBody, send }) {
  if (req.method !== 'POST') return send(res, 405, { error: 'method' });
  // Mỗi câu hỏi tốn tiền: chỉ nhận từ giao diện chạy trên chính máy này.
  if (!localOrigin(req.headers.origin)) return send(res, 403, { error: 'origin' });
  if (!String(req.headers['content-type'] ?? '').startsWith('application/json')) return send(res, 415, { error: 'content-type' });
  const request = parseChatRequest(JSON.parse(await readBody(req)));
  if (!request) return send(res, 400, { error: 'Câu hỏi không hợp lệ.' });
  if (busy >= 2) return send(res, 429, { error: 'Đang trả lời câu khác. Chờ xong rồi hỏi tiếp.' });

  let Anthropic;
  try {
    ({ default: Anthropic } = await import('@anthropic-ai/sdk'));
  } catch {
    return send(res, 500, { error: 'Chưa cài SDK. Chạy npm install trong thư mục dự án rồi khởi động lại.' });
  }

  busy++;
  res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  const line = (o) => { if (!res.writableEnded && !res.destroyed) res.write(JSON.stringify(o) + '\n'); };
  let stream;
  res.on('close', () => { if (!res.writableFinished) stream?.abort(); });
  try {
    const client = new Anthropic();
    stream = client.messages.stream(buildParams(request));
    stream.on('text', (text) => line({ type: 'delta', text }));
    const final = await stream.finalMessage();
    if (final.stop_reason === 'refusal') line({ type: 'error', message: 'Model từ chối trả lời câu này. Thử hỏi theo cách khác.' });
    else if (final.stop_reason === 'max_tokens') line({ type: 'error', message: 'Câu trả lời bị cắt vì quá dài. Hỏi hẹp lại hoặc bảo "viết tiếp".' });
    line({ type: 'done' });
  } catch (err) {
    if (!res.destroyed) {
      console.error('[chat]', err?.status ?? '', err?.message ?? err);
      line({ type: 'error', message: friendly(err, Anthropic) });
    }
  } finally {
    busy--;
    res.end();
  }
}
