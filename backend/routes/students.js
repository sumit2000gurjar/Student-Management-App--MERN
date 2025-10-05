const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const sendMail = require("../middlewares/mailer");
const path = require("path");
const multer = require("multer");
const { body, validationResult } = require("express-validator");
const Student = require("../models/StudentModel");

// 🔑 Middlewares
const { verifyToken } = require("../middlewares/authMiddleware");
const { isAdmin } = require("../middlewares/roleMiddleware");

// ✅ Random Password Generator
function generateRandomPassword(length) {
  const charset =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=";
  let password = "";
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * charset.length);
    password += charset[randomIndex];
  }
  return password;
}

// ✅ Multer setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "uploads", "profile-pics"));
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});
const upload = multer({ storage: storage });

// ===================== ROUTES =====================

// ✅ Login Route
router.post("/login", async (req, res) => {
  try {
    // //console.log("🟢 Login Body:", req.body); // 
    const { email, password } = req.body;


    // 🔍 Find student by email
    const student = await Student.findOne({ email }).select("+password");
    if (!student) return res.status(404).json({ message: "User not found" });

    //console.log("Student Password from DB:", student.password); // 👈 Debug DB password
    // 🔑 Compare password
    const isMatch = await bcrypt.compare(password, student.password);
    //console.log("password", student.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid password" });

    // 🎟️ Generate token
    const token = jwt.sign(
      { id: student._id, role: student.role || "Admin" },
      process.env.JWT_SECRET || "mysecretkey",
      { expiresIn: "1d" }
    );

    res.json({
      token,
      user: {
        id: student._id,
        name: student.name,
        email: student.email,
        role: student.role || "student",
      },
    });
  } catch (error) {
    //console.error("Login Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ GET Students (Admin + Student both can access)
router.get("/list", verifyToken, async (req, res) => {
  try {
    const { page = 1, limit = 5, search = "" } = req.query;

    let query = {};
    if (search) {
      query = !isNaN(search)
        ? { rollnum: Number(search) }
        : { name: { $regex: search, $options: "i" } };
    }

    const students = await Student.find(query)
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const total = await Student.countDocuments(query);

    res.json({ students, total, page: Number(page), limit: Number(limit) });
  } catch (error) {
    //console.error("🔥 Error in /students/list:", error);
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
});

// ✅ GET Student by ID (Admin + Student both can access)
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (error) {
    //console.error("Error fetching student:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ✅ Add Student (Admin only)
router.post(
  "/add",
  verifyToken,
  isAdmin,
  upload.single("profilePic"),
  [
    body("name").trim().notEmpty().withMessage("name is required"),
    body("rollnum")
      .isNumeric()
      .notEmpty()
      .withMessage("rollnumber is required"),
    body("age").isInt({ min: 1 }).notEmpty().withMessage("age is required"),
    body("role").trim().notEmpty().withMessage("role is required"),
  ],
  async (req, res) => {
    const error = validationResult(req);
    if (!error.isEmpty()) {
      return res
        .status(400)
        .json({ message: "Validation Failed!", errors: error.array() });
    }

    try {
      const { name, rollnum, age, email, role } = req.body;
      const profilePic = req.file ? req.file.filename : null;
      const existingStudent = await Student.findOne({ rollnum });
      if (existingStudent)
        return res.status(409).json({ message: "Student already exists" });
      const plainPassword = generateRandomPassword(8);
      const hashedPassword = await bcrypt.hash(plainPassword, 10);
      const student = new Student({
        name,
        rollnum,
        age,
        email,
        profilePic,
        password: hashedPassword,
        role,
      });

      await student.save();

      try {
        await sendMail(
          student.email,
          "Student Profile Created",
          `Hello ${student.name},\n\nYour temporary password is: ${plainPassword}`
        );
      } catch (mailError) {
        //console.error("❌ Mail send failed:", mailError.message);
      }

      const studentObj = student.toObject();
      delete studentObj.password;
      res
        .status(201)
        .json({
          message: "Student added successfully ✅",
          student: studentObj,
        });
    } catch (error) {
      //console.error("Error in /add route:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
);

// ✅ Update Student (Admin only)
router.put(
  "/:id",
  verifyToken,
  isAdmin,
  upload.single("profilePic"),
  async (req, res) => {
    try {
      const updateData = { ...req.body };
      if (req.file) updateData.profilePic = req.file.filename;
      const student = await Student.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true }
      );
      if (!student)
        return res.status(404).json({ message: "Student not found" });
      await sendMail(
        student.email,
        "Profile Updated",
        `Hello ${student.name}, your profile was updated.`
      );
      res.json({ message: "Student updated", student });
    } catch (error) {
      //console.error("Error updating student:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
);

// ✅ Delete Student (Admin only)
router.delete("/:id", verifyToken, isAdmin, async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json({ message: "Student deleted" });
  } catch (error) {
    //console.error("Error deleting student:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});


// 🚨 TEMP ROUTE: create initial Admin
// router.post("/create-initial-admin", async (req, res) => {
//   try {
//     const bcrypt = require("bcryptjs");
//     const Student = require("../models/StudentModel");

//     // check if admin already exists
//     const existingAdmin = await Student.findOne({ email: "schhalotre1@gmail.com" });
//     if (existingAdmin) return res.status(400).json({ message: "Admin already exists" });

//     const hashedPassword = await bcrypt.hash("admin123", 10);

//     const admin = new Student({
//       name: "Admin User",
//       rollnum: 101,
//       age: 25,
//       email: "schhalotre1@gmail.com",
//       password: hashedPassword,
//       role: "Admin"
//     });

//     await admin.save();

//     res.status(201).json({
//       message: "✅ Initial Admin created successfully!",
//       email: admin.email,
//       tempPassword: "admin123"
//     });

//   } catch (err) {
//     //console.error("❌ Error creating initial admin:", err);
//     res.status(500).json({ message: err.message });
//   }
// });



module.exports = router;
