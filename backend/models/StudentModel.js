const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role :{type:String , required:true , enum:["Student" , "Admin"],default:"Student"},
    age: {
      type: Number,
      required: true,
      min: 1, // age ki minimum value 1 honi chahiye  // age ki maximum value 100 honi chahiye
    },
    dob: { type: Date }, // ✅ date of birth
    gender: { type: String, enum: ["Male", "Female", "Other"] ,default:"Male"},
    address: { type: String },
    contactNumber: { type: String },
    rollnum: { type: Number, required: true, unique: true },
    course: { type: String }, // e.g., B.Tech, B.Sc
    branch: { type: String }, // e.g., CSE, Mechanical
    semester: { type: Number }, 
    admissionDate: { type: Date, default: Date.now },

    guardianName: { type: String },
    guardianContact: { type: String },
    guardianEmail: { type: String },
    relation: { type: String },

    feesPaid: { type: Number, default: 0 },
    feesDue: { type: Number, default: 0 },
    feesStatus: {
      type: String,
      enum: ["Paid", "Pending", "Partial"],
      default: "Pending",
    },
    scholarship: { type: String },

    email: { type: String, required: true, unique: true },
    password: { type: String, select: false },

    profilePic: { type: String },
    status: {
      type: String,
      enum: ["Active", "Inactive", "Passed", "Dropped"],
      default: "Active",
    },
  },
  { timestamps: true }
); // ✅ createdAt, updatedAt automatic

console.log("Student Schema fields:", Object.keys(studentSchema.paths));
module.exports =
  mongoose.models.Student || mongoose.model("Student", studentSchema);
