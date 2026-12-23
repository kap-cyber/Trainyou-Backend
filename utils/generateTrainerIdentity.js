const getAvatarUrl = (seed) => {
  if (!seed) return null;
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(seed)}&backgroundColor=0D9488&textColor=ffffff&fontSize=35&fontWeight=500`;
};
const generateTrainerIdentity = (user) => {
  const profile = user.trainerProfile;

  const nameVisibility = profile?.nameVisibility || "avatar";

  let displayName;

  if (nameVisibility === "real") {
    displayName = profile?.fullName || user.avatarName;
  } else {
    displayName = user.avatarName;
  }

  return {
    avatarName: user.avatarName,
    avatarUrl: getAvatarUrl(user.avatarName),

    displayName,
    displayNameAvatarUrl: getAvatarUrl(displayName),

    nameVisibility,
  };
};

module.exports = generateTrainerIdentity;