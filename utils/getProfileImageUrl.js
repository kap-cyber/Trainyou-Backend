const { getPresignedUrl } = require("../services/minioServices");
const getProfileImageUrl = async (user) => {
  console.log("profile image hit");
  try {
    let filePath = user.trainerProfile?.avatarphoto;
    if (!filePath) {
      filePath =
        user.role === "trainer"
          ? "system/default-avatarPhoto.jpg"
          : "system/default-logo.jpg";
    }
    const signedUrl = await getPresignedUrl(filePath);
    return signedUrl;
  } catch (error) {
    console.error("Error genrating signed url", error);
    return null;
  }
};
module.exports = getProfileImageUrl;
