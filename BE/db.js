const mysql = require("mysql2");

const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "", // nếu có thì điền
    database: "school_management",
});

connection.connect((err) => {
    if (err) {
        console.error("❌ Kết nối DB thất bại:", err);
    } else {
        console.log("✅ Kết nối MySQL thành công");
    }
});

module.exports = connection;