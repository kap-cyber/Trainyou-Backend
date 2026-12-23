const getAvatarUrl = (seed) => {
  if (!seed) return null;
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(seed)}&backgroundColor=0D9488&textColor=ffffff&fontSize=35&fontWeight=500`;
};

const generateInstituteIdentity = (user) => {
  const profile = user.instituteProfile;

  // 🎯 Brand name (institute identity)
  const brandName = profile?.instituteName || user.avatarName;

  return {
    avatarName: user.avatarName,                 // 🔒 common
    avatarUrl: getAvatarUrl(user.avatarName),    // 🔥 always

    brandName: brandName,                        // 🏢 business identity
    brandNameAvatarUrl: getAvatarUrl(brandName), // 🔥 always
  };
};

module.exports = generateInstituteIdentity;