const express = require("express");
const router = express.Router();
const userController = require("../../controlllers/userController");
const { protect } = require("../../middleware/auth");
const { checkAccess } = require("../../middleware/accessCheck");

// Only admin can manage users
router.use(protect);


router.get("/",protect ,userController.getUsers);
router.get("/add",protect ,userController.addUserForm);
router.post("/add",protect ,userController.createUser);

router.get("/edit/:id",protect ,userController.editUserForm);
router.post("/edit/:id",protect ,userController.updateUser);

router.get("/delete/:id", protect,userController.deleteUser);

module.exports = router;

