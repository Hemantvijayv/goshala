const Registration = require("../models/Registration");

exports.registerForEvent = async (req, res) => {
  try {
    const { eventName, name, phone } = req.body;

    if (!eventName || !name || !phone) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newRegistration = new Registration({ eventName, name, phone });
    await newRegistration.save();

    res.status(201).json({ message: "Registration successful" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// (Optional) Admin can fetch all registrations
exports.getRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find();
    res.json(registrations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete registration
exports.deleteRegistration = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Registration.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: "Registration not found" });
    res.json({ message: "Registration deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

