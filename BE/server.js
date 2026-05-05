const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// 🔥 KẾT NỐI DB
const db = require("./db");

// ==========================
// 1. AUTH (GIỮ NGUYÊN)
// ==========================
app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const safeEmail = String(email || "").trim();
    const safePassword = String(password || "").trim();

    if (safeEmail === "admin@gmail.com" && safePassword === "123456") {
        res.json({ success: true, accessToken: "fake-jwt-token-123" });
    } else {
        res
            .status(401)
            .json({ success: false, message: "Sai tài khoản hoặc mật khẩu rùi!" });
    }
});

// ==========================
// DASHBOARD (tạm fix cứng)
// ==========================
app.get("/api/dashboard/stats", async (req, res) => {
    try {
        db.query("SELECT COUNT(*) as totalStudents FROM students", (err, s) => {
            db.query("SELECT COUNT(*) as totalTeachers FROM teachers", (err2, t) => {
                db.query("SELECT COUNT(*) as totalSubjects FROM subjects", (err3, sub) => {
                    res.json({
                        totalStudents: s[0].totalStudents,
                        totalTeachers: t[0].totalTeachers,
                        totalSubjects: sub[0].totalSubjects,
                    });
                });
            });
        });
    } catch (err) {
        res.status(500).json(err);
    }
});

// ==========================
// 1. STUDENTS
// ==========================
app.get("/api/students", (req, res) => {
    db.query("SELECT * FROM students", (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

app.post("/api/students", (req, res) => {
    const { fullName, email, department, identityCode, phoneNumber } = req.body;

    const sql = `
    INSERT INTO students (fullName, email, department, identityCode, phoneNumber)
    VALUES (?, ?, ?, ?, ?)
  `;

    db.query(
        sql,
        [fullName, email, department, identityCode, phoneNumber],
        (err) => {
            if (err)
                return res
                    .status(400)
                    .json({ success: false, message: "Mã học sinh đã tồn tại!" });

            res.json({ success: true, message: "Thêm thành công!" });
        }
    );
});

app.put("/api/students/:identityCode", (req, res) => {
    const { fullName, email, department, phoneNumber } = req.body;

    const sql = `
    UPDATE students
    SET fullName=?, email=?, department=?, phoneNumber=?
    WHERE identityCode=?
  `;

    db.query(
        sql,
        [fullName, email, department, phoneNumber, req.params.identityCode],
        (err, result) => {
            if (err) return res.status(500).json(err);

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: "Không tìm thấy!" });
            }

            res.json({ success: true, message: "Sửa thành công!" });
        }
    );
});

app.delete("/api/students/:identityCode", (req, res) => {
    db.query(
        "DELETE FROM students WHERE identityCode=?",
        [req.params.identityCode],
        (err, result) => {
            if (err) return res.status(500).json(err);

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: "Không tìm thấy để xóa!" });
            }

            res.json({ success: true, message: "Xóa thành công!" });
        }
    );
});

// ==========================
// 2. TEACHERS
// ==========================
app.get("/api/teachers", (req, res) => {
    db.query("SELECT * FROM teachers", (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

app.post("/api/teachers", (req, res) => {
    const { fullName, email, department, identityCode, phoneNumber } = req.body;

    const sql = `
    INSERT INTO teachers (fullName, email, department, identityCode, phoneNumber)
    VALUES (?, ?, ?, ?, ?)
  `;

    db.query(
        sql,
        [fullName, email, department, identityCode, phoneNumber],
        (err) => {
            if (err)
                return res
                    .status(400)
                    .json({ success: false, message: "Mã giáo viên đã tồn tại!" });

            res.json({ success: true, message: "Thêm thành công!" });
        }
    );
});

app.put("/api/teachers/:identityCode", (req, res) => {
    const { fullName, email, department, phoneNumber } = req.body;

    const sql = `
    UPDATE teachers
    SET fullName=?, email=?, department=?, phoneNumber=?
    WHERE identityCode=?
  `;

    db.query(
        sql,
        [fullName, email, department, phoneNumber, req.params.identityCode],
        (err, result) => {
            if (err) return res.status(500).json(err);

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: "Không tìm thấy!" });
            }

            res.json({ success: true, message: "Sửa thành công!" });
        }
    );
});

app.delete("/api/teachers/:identityCode", (req, res) => {
    db.query(
        "DELETE FROM teachers WHERE identityCode=?",
        [req.params.identityCode],
        (err, result) => {
            if (err) return res.status(500).json(err);

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: "Không tìm thấy!" });
            }

            res.json({ success: true, message: "Xóa thành công!" });
        }
    );
});

// ==========================
// 3. SUBJECTS
// ==========================
app.get("/api/subjects", (req, res) => {
    db.query("SELECT * FROM subjects", (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

app.post("/api/subjects", (req, res) => {
    const { name, subjectCode } = req.body;

    const sql = `
    INSERT INTO subjects (name, subjectCode, updatedAt)
    VALUES (?, ?, NOW())
  `;

    db.query(sql, [name, subjectCode], (err) => {
        if (err)
            return res
                .status(400)
                .json({ success: false, message: "Mã môn học đã tồn tại!" });

        res.json({ success: true, message: "Thêm thành công!" });
    });
});

app.put("/api/subjects/:subjectCode", (req, res) => {
    const { name } = req.body;

    const sql = `
    UPDATE subjects
    SET name=?, updatedAt=NOW()
    WHERE subjectCode=?
  `;

    db.query(sql, [name, req.params.subjectCode], (err, result) => {
        if (err) return res.status(500).json(err);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Không tìm thấy!" });
        }

        res.json({ success: true, message: "Sửa thành công!" });
    });
});

app.delete("/api/subjects/:subjectCode", (req, res) => {
    db.query(
        "DELETE FROM subjects WHERE subjectCode=?",
        [req.params.subjectCode],
        (err, result) => {
            if (err) return res.status(500).json(err);

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: "Không tìm thấy!" });
            }

            res.json({ success: true, message: "Xóa thành công!" });
        }
    );
});

// ==========================
// 4. CHAPTERS
// ==========================
app.get("/api/chapters", (req, res) => {
    db.query("SELECT * FROM chapters", (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

app.post("/api/chapters", (req, res) => {
    const { id, name, chapterNumber, subjectCode } = req.body;

    const sql = `
    INSERT INTO chapters (id, name, chapterNumber, subjectCode, updatedAt)
    VALUES (?, ?, ?, ?, NOW())
  `;

    db.query(sql, [id, name, chapterNumber, subjectCode], (err) => {
        if (err)
            return res
                .status(400)
                .json({ success: false, message: "ID chương đã tồn tại!" });

        res.json({ success: true, message: "Thêm thành công!" });
    });
});

app.put("/api/chapters/:id", (req, res) => {
    const { name, chapterNumber, subjectCode } = req.body;

    const sql = `
    UPDATE chapters
    SET name=?, chapterNumber=?, subjectCode=?, updatedAt=NOW()
    WHERE id=?
  `;

    db.query(sql, [name, chapterNumber, subjectCode, req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Không tìm thấy!" });
        }

        res.json({ success: true, message: "Sửa thành công!" });
    });
});

app.delete("/api/chapters/:id", (req, res) => {
    db.query(
        "DELETE FROM chapters WHERE id=?",
        [req.params.id],
        (err, result) => {
            if (err) return res.status(500).json(err);

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: "Không tìm thấy để xóa!" });
            }

            res.json({ success: true, message: "Xóa thành công!" });
        }
    );
});

// ==========================
const PORT = 3001;
app.listen(PORT, () => {
    console.log(`🚀 Backend chạy tại http://localhost:${PORT}`);
});