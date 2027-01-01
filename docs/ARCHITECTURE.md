# ARCHITECTURE

## Quyết định chốt
| Mục | Chọn | Lý do |
|---|---|---|
| Ngôn ngữ | TypeScript | Nội dung có cấu trúc (thiết bị, bài, câu hỏi); kiểu giúp không sai schema |
| UI | React 19 + Vite | Cần sơ đồ tương tác và mô phỏng; tải nhanh, chạy tĩnh |
| Định tuyến | React Router (hash hoặc browser, xem ghi chú) | Điều hướng giữa phòng/thiết bị/bài |
| Hình vẽ | **SVG tự vẽ bằng React** (không dùng ảnh bitmap) | Bấm vào từng phần, đổi màu theo lớp, hoạt họa dòng chảy, sắc nét ở mọi cỡ |
| Hoạt họa | CSS + `motion` (Framer Motion) khi cần | Dòng điện/nước/gói tin; tôn trọng reduced-motion |
| Trạng thái | Zustand (nhỏ) hoặc React context | Lớp xem, tiến độ, trạng thái mô phỏng |
| Lưu trữ | `localStorage` + SQLite cục bộ qua `server/index.mjs` (Node `node:sqlite`, cổng 3001, file `data/progress.db`, ảnh chụp theo ngày giữ 30 ngày). Có hàm xuất/nhập JSON | Tiến độ cá nhân không mất khi xóa dữ liệu trình duyệt. Gộp hai bản bằng `src/lib/merge.ts`; trạng thái đồng bộ ở `src/lib/sync.ts` |
| Style | **CSS thuần với custom properties + CSS Modules** | Dễ có bản sắc riêng, tránh diện mạo "Tailwind mặc định" |
| Nội dung | Dữ liệu có kiểu trong `src/content/` (TS/JSON) + văn bản dài bằng MDX hoặc Markdown | Tách nội dung khỏi giao diện, dễ mở rộng |
| Test | Vitest cho logic mô phỏng và máy tính; kiểm tra giao diện bằng ảnh chụp (Playwright CLI) | Mô phỏng sai là sai kiến thức |
| Tìm kiếm | Chỉ mục phía client (vd. MiniSearch/Fuse) | Offline |

> Cần Node ≥ 20 (đã chọn Node 22 LTS). Phiên bản thư viện chốt lúc khởi tạo, ghi lại trong `PROGRESS.md`.
> Triển khai: build tĩnh (`vite build`), mở được bằng bất kỳ static host nào hoặc mở cục bộ. Nếu dùng `file://` thì chọn hash routing.

## Cấu trúc thư mục (đích)
```
Data_center_app/
├─ CLAUDE.md
├─ docs/                      # tài liệu dự án (file này)
├─ .claude/skills/            # frontend-design, (playwright-cli sau này)
├─ public/
├─ src/
│  ├─ app/                    # shell, router, layout, providers
│  ├─ content/
│  │  ├─ devices/             # mỗi thiết bị 1 file: dữ liệu thẻ thiết bị
│  │  ├─ rooms/               # định nghĩa phòng + vị trí thiết bị
│  │  ├─ lessons/             # bài học (MDX/MD) theo mô-đun
│  │  ├─ questions/           # ngân hàng câu hỏi + quiz
│  │  ├─ glossary/            # thuật ngữ
│  │  └─ index.ts             # nạp và kiểm tra toàn bộ nội dung
│  ├─ features/
│  │  ├─ building-map/        # bản đồ tòa nhà, lớp xem
│  │  ├─ device-card/
│  │  ├─ point-mode/          # chế độ "chỉ tay"
│  │  ├─ sim-power/           # mô phỏng điện (logic thuần + view)
│  │  ├─ sim-cooling/
│  │  ├─ sim-network/
│  │  ├─ calculators/
│  │  ├─ review/              # flashcard, SRS, quiz
│  │  └─ search/
│  ├─ diagrams/               # thành phần SVG dùng lại (UPS, rack, chiller, switch...)
│  ├─ lib/                    # tiện ích, lưu trữ, SRS, đơn vị
│  ├─ styles/                 # token, reset, global
│  └─ main.tsx
├─ tests/
└─ package.json
```

### Bổ sung thực tế (lượt 9)
- `src/content/rooms.ts` (20 phòng, `ROOM_CHAIN`), `scenes.ts` (lưới cảnh từng phòng), `equipment/` (97 thiết bị nhỏ kiểu `Equip`), `devices/new-devices.ts`, `procedures2.ts` và `procLinks.ts`.
- `src/diagrams/Glyphs.tsx` (thư viện biểu tượng), `specs.ts` + `SpecDiagram.tsx` (sơ đồ thẻ thiết bị dựng từ dữ liệu), `src/features/room/RoomScene.tsx`.
- `lessons/module3d.ts` (CCNP), `questions/bank9.ts`; `Domain.lessons` trong `paths.ts`; `Cell` trong `LessonPage.tsx` đổi mã bài trong bảng thành liên kết.

## Mô hình dữ liệu (rút gọn)
```ts
type Pillar = 'power' | 'cooling' | 'network' | 'facility' | 'safety' | 'ops';

interface Device {
  id: string;                 // 'ups-online'
  nameVi: string; nameEn: string;
  pillar: Pillar;
  oneLiner: string;           // là gì + làm gì, 1 câu
  upstream: string[]; downstream: string[];   // id thiết bị
  parts: { id: string; label: string; role: string; svgRef: string }[]; // chi tiết bấm được
  specs: { label: string; value: string; note?: string; needsVerify?: boolean }[];
  failureModes: { mode: string; signs: string; impact: string; nocAction: string }[];
  answer30s: string;          // đáp án nói được trong 30 giây
  faq: { q: string; a: string }[];
  lessonIds: string[];
  sources: SourceRef[];
}

interface Room { id: string; nameVi: string; floor: number; deviceIds: string[]; layout: LayoutRef; }

interface Question {
  id: string; pillar: Pillar; level: 1|2|3;
  kind: 'interview' | 'mcq' | 'flash' | 'point';
  q: string; shortAnswer: string; fullAnswer?: string;
  pitfalls?: string[]; followUps?: string[];
  deviceId?: string; lessonId?: string; sources: SourceRef[];
}

interface SourceRef { title: string; url?: string; note?: string }
```
- Một script kiểm tra (`npm run content:check`) phải báo lỗi khi: `id` trùng, `upstream/downstream` trỏ tới id không tồn tại, thiết bị không thuộc phòng nào, thiết bị thiếu `answer30s` hoặc `failureModes`, giá trị `needsVerify` còn sót khi build release.

## Quy ước mô phỏng
- Logic mô phỏng là **hàm thuần** trong `*/model.ts` (nhận trạng thái + sự kiện, trả trạng thái mới), **tách khỏi view** để test được.
- Mọi hằng số vật lý (nhiệt dung, hệ số...) ở một chỗ, có chú thích đơn vị và nguồn.
- Mô phỏng là **mô hình giáo dục đơn giản**, phải ghi rõ giả định trên màn hình, không giả vờ chính xác kỹ thuật.

## Quy ước code
- Component nhỏ, SVG chia thành các phần có `id` ổn định để bấm và gắn nhãn.
- Màu chỉ lấy từ token trong `styles/tokens.css` (không viết mã màu rải rác).
- Mọi phần tử bấm được phải truy cập được bằng bàn phím và có nhãn cho trình đọc màn hình.
- Không thêm thư viện lớn mà chưa ghi lý do vào `PROGRESS.md`.
- Ngôn ngữ trong code: tên biến tiếng Anh; nội dung hiển thị tiếng Việt.

## Hiệu năng
- Tách mã theo route; nạp bài học theo yêu cầu.
- SVG phức tạp tách thành component, tránh tạo lại mỗi lần render mô phỏng.
- Ngân sách: trang đầu < 250 kB JS (gzip) là mục tiêu, không phải luật cứng.

## Khối `figure` và sơ đồ minh họa
Bài học có khối `{ t: 'figure', id }` trỏ tới bảng `FIGURES` (`src/content/figures.ts`, gộp từ `figures-m0.ts`, `figures-ops.ts`, `figures-tech.ts`). Mỗi hình có `alt` (cho trình đọc màn hình), `caption` và `spec`. `spec.kind`: `flow`, `lanes`, `stack`, `timeline`, `compare`, `bars`, `hub`, `steps`, `graph` (dựng từ dữ liệu, bộ vẽ ở `src/features/lesson/Diagrams.tsx`) và `custom` (SVG vẽ tay trong `DiagramsCustom.tsx`, id thuộc `CUSTOM_FIGURE_IDS`). Màu theo `Tone` (power, cooling, network, ok, alert, primary, neutral), dùng chung biến màu của giao diện nên tự đổi theo chủ đề sáng/tối. `content:check` báo lỗi khi `figure` trỏ tới id không tồn tại.


## Xưởng thực hành (phiên 3)
`src/lib/{rackLab,dcBuilder,installLab,cert,caseLab}.ts` là hàm thuần có test; giao diện ở `src/features/build/`. Trạng thái lưu qua hook `useSaved(key, init)` trong `progress.ts`, vào trường `saves` của tiến độ.
