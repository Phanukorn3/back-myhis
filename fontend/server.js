import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3000; 

// --- Middleware ---
app.use(cors()); 
app.use(express.json()); 

// --- VVV แก้ไข 1: "ฐานข้อมูลจำลอง" (User Profiles) ---
// (ผมใช้ข้อมูลที่สะอาด ที่เราเคยใช้ใน UserList.vue)
const userProfiles = [
  { id: 1, name: "Alice", imageUrl: "https://picsum.photos/seed/1/200/200", bio: "ตารางแสดงข้อมูลของผู้ใช้ 1" },
  { id: 2, name: "Bob", imageUrl: "https://picsum.photos/seed/2/200/200", bio: "ตารางแสดงข้อมูลของผู้ใช้ 2" },
  { id: 3, name: "Charlie", imageUrl: "https://picsum.photos/seed/3/200/200", bio: "ตารางแสดงข้อมูลของผู้ใช้ 3" },
  { id: 4, name: "David", imageUrl: "https://picsum.photos/seed/4/200/200", bio: "ตารางแสดงข้อมูลของผู้ใช้ 4" },
  { id: 5, name: "Eve", imageUrl: "https://picsum.photos/seed/5/200/200", bio: "ตารางแสดงข้อมูลของผู้ใช้ 5" },
  { id: 6, name: "Frank", imageUrl: "https://picsum.photos/seed/6/200/200", bio: "ตารางแสดงข้อมูลของผู้ใช้ 6" },
  { id: 7, name: "Grace", imageUrl: "https://picsum.photos/seed/7/200/200", bio: "ตารางแสดงข้อมูลของผู้ใช้ 7" },
  { id: 8, name: "Heidi", imageUrl: "https://picsum.photos/seed/8/200/200", bio: "ตารางแสดงข้อมูลของผู้ใช้ 8" },
  { id: 9, name: "Ivan", imageUrl: "https://picsum.photos/seed/9/200/200", bio: "ตารางแสดงข้อมูลของผู้ใช้ 9" },
  { id: 10, name: "Judy", imageUrl: "https://picsum.photos/seed/10/200/200", bio: "ตารางแสดงข้อมูลของผู้ใช้ 10" },
  { id: 11, name: "Mallory", imageUrl: "https://picsum.photos/seed/11/200/200", bio: "ตารางแสดงข้อมูลของผู้ใช้ 11" },
];

// --- "ฐานข้อมูลจำลอง" (User Accounts) ---
let registeredUsers = [
  { id: "1", username: "admin", password: "1234" },
  { id: "2", username: "user", password: "pass" },
];

// --- VVV เพิ่ม 2: "ฐานข้อมูลจำลอง" (History) ---
// (ข้อมูลนี้คือข้อมูลที่ UserDetail.vue ต้องการ)
let allHistory = {
  // ประวัติของ User ID 1 (Alice)
  "1": [ 
    { id: 101, date: "2025-10-25", type: "Upload", title: "Video A", details: "อัปโหลดวิดีโอ A สำเร็จ" },
    { id: 102, date: "2025-10-24", type: "Edit", title: "Profile", details: "แก้ไขรูปโปรไฟล์" },
  ],
  // ประวัติของ User ID 2 (Bob)
  "2": [
    { id: 201, date: "2025-10-20", type: "Download", title: "Document B", details: "ดาวน์โหลดเอกสาร" },
  ],
  // ประวัติของ User ID 3 (Charlie)
  "3": [
    { id: 301, date: "2025-10-22", type: "Upload", title: "Image C", details: "อัปโหลดรูปภาพ C" },
    { id: 302, date: "2025-10-21", type: "Delete", title: "Video D", details: "ลบวิดีโอ D" },
  ],
  // (ประวัติของคนอื่นๆ จะเป็น array ว่าง)
};
// --- ^^^ สิ้นสุดส่วนที่เพิ่ม ^^^ ---


// ----------------------------------------------
// 🚀 Endpoint: Register, Login, Reset...
// (ผมจะแก้ path ให้เป็น /api/auth/... ให้หมดเพื่อให้ตรงกับ Client)
// ----------------------------------------------
app.post("/api/auth/register", (req, res) => {
  console.log("Request to /register:", req.body);
  const { username } = req.body;
  const existingUser = registeredUsers.find((u) => u.username === username);
  if (existingUser) {
    return res.status(400).json({ username: ["..."] });
  }
  const newUser = { id: String(Date.now()), ...req.body };
  registeredUsers.push(newUser);
  return res.status(201).json({ message: "Registration successful" });
});

app.post("/api/auth/login", (req, res) => {
  console.log("Request to /login:", req.body);
  const { username, password } = req.body;
  const user = registeredUsers.find(
    (u) => u.username === username && u.password === password
  );
  if (user) {
    return res.status(200).json({
      token: `fake-jwt-token-for-${user.username}`,
      user: { id: user.id, username: user.username },
    });
  }
  return res.status(401).json({ detail: "..." });
});

app.post("/api/reset-password", (req, res) => {
  console.log("Request to /reset-password");
  // ... (โค้ด reset) ...
  return res.status(200).json({ message: "Password reset successful" });
});


// ----------------------------------------------
// 🚀 Endpoint: Get User List (สำหรับ UserList.vue)
// (ใช้ path ที่คุณต้องการ /api/userlist)
// ----------------------------------------------
app.get("/api/userlist", (req, res) => {
  console.log("Request to /api/userlist (ดึง User List)");
  return res.status(200).json(userProfiles);
});


// ----------------------------------------------
// VVV แก้ไข 3: Endpoints สำหรับ "UserDetail.vue"
// ----------------------------------------------

// 1. Endpoint: ดึงข้อมูล Profile "เฉพาะคน"
// (แก้ path จาก /user/:id เป็น /users/:id ให้ตรงกับ Vue)
app.get("/api/users/:id", (req, res) => {
  const userId = req.params.id;
  console.log(`Request to /api/users/${userId} (ดึงข้อมูลผู้ใช้)`);
  // (แก้ parseInt เป็น == เพราะ id ใน userProfiles เป็น number)
  const user = userProfiles.find((u) => u.id == userId); 
  if (user) {
    return res.status(200).json(user);
  }
  return res.status(404).json({ detail: "User not found" });
});

// 2. Endpoint: ดึงข้อมูล History "เฉพาะคน" (เพิ่มใหม่)
app.get("/api/history/:userId", (req, res) => {
  const userId = req.params.userId;
  console.log(`Request to /api/history/${userId}`);
  
  // ค้นหาประวัติจาก allHistory (ถ้าไม่เจอ ส่ง [] (array ว่าง)
  const history = allHistory[userId] || []; 
  return res.status(200).json(history);
});

// 3. Endpoint: "ลบ" History (เพิ่มใหม่)
app.delete("/api/history/:itemId", (req, res) => {
  const itemId = req.params.itemId;
  console.log(`Request to DELETE /api/history/${itemId}`);
  
  // (Mock) เราแค่แกล้งทำเป็นลบ โดยการส่ง "สำเร็จ" กลับไป
  console.log(`(Mock) ลบรายการ ${itemId} สำเร็จ`);
  
  return res.status(204).send(); // 204 = No Content (สำเร็จ)
});

// 4. Endpoint: "แก้ไข" History (เพิ่มใหม่)
app.put("/api/history/:itemId", (req, res) => {
  const itemId = req.params.itemId;
  const updatedData = req.body;
  console.log(`Request to PUT /api/history/${itemId}`, updatedData);

  // (Mock) เราแกล้งทำเป็นอัปเดต โดยการส่งข้อมูลใหม่กลับไป
  console.log(`(Mock) อัปเดตรายการ ${itemId} สำเร็จ`);
  
  return res.status(200).json(updatedData); // ส่งข้อมูลที่ "อัปเดตแล้ว" กลับ
});
// --- ^^^ จบส่วนที่แก้ไข ^^^ ---


// --- รัน Server ---
app.listen(PORT, () => {
  console.log(`Mock Node.js server running on http://localhost:${PORT}`);
});