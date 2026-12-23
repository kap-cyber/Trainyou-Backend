require("dotenv").config();
const express = require("express");
const authroute = require("./routes/authRoutes");
const roleRoutes = require("./routes/roleRoutes");
const profileRoutes = require("./routes/profileRoutes");
const requirementRoutes = require("./routes/requirementRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const instituteRoutes = require("./routes/instituteRoutes");
const supportRequestRoutes = require("./routes/supportRequestRoutes");
const companyRoutes = require("./routes/admin/categoryRoutes"); // for admin only upload company
const areaRoutes = require("./routes/admin/subCategoryRoutes");
const userRoutes = require("./routes/admin/userManagementRoutes");
const userTrainingRoutes = require("./routes/admin/userTrainingRoutes");
const { Socket } = require("./config/socket");
const chatRoutes = require("./routes/chatRoutes");
const minioClient = require("./config/minio");
const http = require("http");
const cors = require("cors");
const connectDB = require("./config/db");
const Port = process.env.PORT || 5000;

const app = express();

connectDB();



const allowedOrigins = [
  process.env.LOCAL_URL,
  process.env.MAIN_FRONTEND_URL
];

app.use(cors({
  origin: function (origin, callback) {

    console.log("Incoming Origin:", origin);
    console.log("Allowed Origins:", allowedOrigins);
    console.log("Match:", allowedOrigins.includes(origin));

    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    } else {
      return callback(new Error("CORS not allowed"));
    }
  }
}));
console.log("LOCAL_URL:", process.env.LOCAL_URL);
console.log("MAIN_FRONTEND_URL:", process.env.MAIN_FRONTEND_URL);
async function initMinio() {
  const exists = await minioClient.bucketExists(process.env.MINIO_BUCKET);

  if (!exists) {
    await minioClient.makeBucket(process.env.MINIO_BUCKET, "us-east-1");
    console.log("Bucket created successfully");
  } else {
    console.log("Bucket already exists");
  }
}

initMinio();
app.use(express.json());
app.use("/api/auth", authroute);
app.use("/api/role", roleRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/requirement", requirementRoutes);
app.use("/api/application", applicationRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/institutes", instituteRoutes);
app.use("/api/support-request", supportRequestRoutes);
app.use("/api/admin/company", companyRoutes);
app.use("/api/admin/area", areaRoutes);
app.use("/api/admin/users", userRoutes);
app.use("/api/admin/user-training",userTrainingRoutes);

const server = http.createServer(app);

//  http server send to socket function/config/connection
Socket(server);

server.listen(Port, () => {
  console.log("Server Running on Port :", Port);
});
