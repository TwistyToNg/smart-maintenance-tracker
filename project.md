# 🛠️ Project Plan: Smart Maintenance & Tracking Web App (GAS Edition)

ระบบแจ้งซ่อมและติดตามสถานะงานแบบครบวงจร (Full-stack) พัฒนาด้วย Google Apps Script โดยใช้ Google Sheets เป็นฐานข้อมูล และ Google Drive เป็นที่เก็บไฟล์ภาพ

## 1. Vision & Goals
* **Cross-platform:** ใช้งานได้ลื่นไหลทั้งบนมือถือ (Mobile-first) และคอมพิวเตอร์
* **Real-time Tracking:** ติดตามสถานะได้ตั้งแต่เริ่มจนจบ (Initiate -> In-Process -> Finished)
* **Centralized Data:** ข้อมูลทุกอย่างรวมถึงรูปภาพและบทสนทนาถูกจัดเก็บอย่างเป็นระบบเพื่อนำไปทำ Report ต่อได้

---

## 2. Database Design (Google Sheets)

### 📊 Sheet: `Tickets` (ตารางหลัก)
| Column | Type | Description |
| :--- | :--- | :--- |
| **Ticket_ID** | String | Key หลัก (เช่น MT-20260408-001) |
| **Timestamp** | DateTime | วันที่/เวลาที่ส่งข้อมูล |
| **Requester_Name** | String | ชื่อผู้แจ้งซ่อม |
| **Priority** | String | ความเร่งด่วน (Normal, Urgent, Emergency) |
| **Description** | Text | รายละเอียดของปัญหา |
| **Photo_URL** | URL | ลิงก์รูปภาพใน Google Drive |
| **Status** | String | `Initiate`, `In-Process`, `Finished`, `Re-Open` |
| **Assignee** | String | ชื่อช่างที่รับผิดชอบ |
| **Rating** | Number | คะแนนความพึงพอใจ (1-5) |
| **Duration_Min** | Formula | คำนวณเวลาที่ใช้ (นาที) |

### 💬 Sheet: `Chat_Logs` (ตารางเก็บการสนทนา)
| Column | Type | Description |
| :--- | :--- | :--- |
| **Log_ID** | Auto | ลำดับการบันทึก |
| **Ticket_ID** | String | เชื่อมโยงกับ Ticket_ID ในตารางหลัก |
| **Sender** | String | ชื่อผู้ส่งข้อความ |
| **Message** | Text | เนื้อหาข้อความโต้ตอบ |
| **Sent_At** | DateTime | วันที่/เวลาที่พิมพ์ |

### ⚙️ Sheet: `Settings` (ตารางตั้งค่า)
| Setting_Name | Value |
| :--- | :--- |
| **Folder_ID** | ID ของ Google Drive Folder สำหรับเก็บรูป |
| **Line_Notify_Token** | Token สำหรับส่งแจ้งเตือนเข้ากลุ่ม Line |

---

## 3. Key Functions (System Capabilities)

### 📱 Frontend Features (หน้าบ้าน)
* **Image Compression:** ระบบย่อขนาดรูปภาพฝั่ง Client ก่อนอัปโหลด เพื่อความรวดเร็วและประหยัดพื้นที่
* **Dynamic Dashboard:** แสดง Card รายการงานแยกตามสีสถานะ และมีระบบ Filter (เช่น ดูเฉพาะงานค้าง)
* **Interaction Modal:** เมื่อกดดูงาน จะมีหน้าต่างขึ้นมาให้พิมพ์แชทโต้ตอบ และปุ่มสำหรับเปลี่ยนสถานะ (Update Status)
* **Feedback System:** เมื่อสถานะเป็น Finished จะแสดงช่องให้ผู้แจ้งกดให้ดาว (Rating)

### ⚙️ Backend Features (Apps Script)
* **Upload Engine:** รับไฟล์ภาพ แปลงเป็น Blob และบันทึกลง Google Drive
* **Notification System:** เชื่อมต่อ Line Notify API เพื่อส่งข้อความเตือนเมื่อมี "งานใหม่" หรือ "งานเสร็จ"
* **Data Retrieval:** ดึงข้อมูลจาก Sheet แบบ JSON เพื่อนำไปแสดงผลบนหน้าเว็บแบบ Asynchronous (ไม่ต้อง Refresh หน้าจอ)

---

## 4. Workflows (ขั้นตอนการทำงาน)

1.  **Submission:** ผู้แจ้งกรอกชื่อ -> เลือกความเร่งด่วน -> ถ่ายรูป/เลือกรูป -> กดส่ง
    * *ระบบ:* ย่อรูป -> อัปโหลดไป Drive -> บันทึกลง Sheet -> ส่ง Line แจ้งกลุ่มช่าง
2.  **Processing:** ช่างเข้ามาดูรายการงาน -> กดปุ่ม "Start Work" -> สถานะเปลี่ยนเป็น `In-Process`
    * *ระบบ:* บันทึกเวลาเริ่มงาน และแจ้งเตือนผ่านหน้าแอป
3.  **Communication:** ทั้งผู้แจ้งและช่างสามารถแชทถาม-ตอบรายละเอียดเพิ่มเติมได้ในตัว Ticket นั้นๆ
4.  **Completion:** ช่างซ่อมเสร็จ -> กดปุ่ม "Finish Work" -> สถานะเปลี่ยนเป็น `Finished`
    * *ระบบ:* ส่ง Line แจ้งผู้แจ้งว่างานเสร็จแล้ว พร้อมลิงก์ให้เข้ามาให้คะแนนประเมิน

---

## 5. Security & Stability (การรักษาความปลอดภัยและเสถียรภาพ)
* **Simple Authentication:** มีหน้า Login ง่ายๆ (เช่น พิมพ์ชื่อพนักงาน) เพื่อระบุตัวตนและบันทึกลง `localStorage`
* **Loading UI:** มีการใช้ Spinner หรือ Progress Bar ระหว่างที่รอการอัปโหลดหรือบันทึกข้อมูล
* **Error Handling:** หาก Google Drive เต็ม หรือ Sheet มีปัญหา ระบบจะส่งข้อความแจ้งเตือนผู้ใช้ว่า "กรุณาลองใหม่ภายหลัง"

