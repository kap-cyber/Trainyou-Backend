const SupportRequest = require("../models/SupportRequest");

const createSupportRequest = async (req, res) => {
  try {
    const email = req.user ? req.user.email : req.body.email;
    const { phone, remarks, allowQuotes, type } = req.body;

    const payload = {
      email,
      phone,
      remarks,
      allowQuotes,
      type,
    };
    if (req.user) {
      payload.userId = req.user.id;
    }
    const data = await SupportRequest.create(payload);

    res.status(201).json({
      success: true,
      message: "Request submitted successfully",
      data,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
// get all need help
const getNeedHelp = async (req, res) => {
  try {
    const data = await NeedHelp.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
// get need help by id
const getNeedHelpById = async (req, res) => {
  try {
    const data = await NeedHelp.findById(req.params.id);

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
// only admin change status
const updateNeedHelpStatus = async (req, res) => {
  try {
    const { isResolved } = req.body;

    const updated = await NeedHelp.findByIdAndUpdate(
      req.params.id,
      { isResolved },
      { new: true },
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Status updated",
      data: updated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
module.exports = {
  createSupportRequest,
  getNeedHelp,
  getNeedHelpById,
  updateNeedHelpStatus,
};
