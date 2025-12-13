const express=require("express");
const router=express.Router();
const taskController=require("../../controlllers/taskController");
const { protect } = require("../../middleware/auth");
const { checkAccess } = require("../../middleware/accessCheck");
// List all tasks
router.get("/",protect ,checkAccess("meetings"),taskController.list);
router.get("/add",protect ,checkAccess("meetings"),taskController.addForm);
router.post("/add",protect ,checkAccess("meetings"),taskController.add);
router.get("/edit/:id",protect ,checkAccess("meetings"),taskController.editForm);
router.post("/edit/:id",protect ,checkAccess("meetings"),taskController.update);
router.post("/delete/:id",protect ,checkAccess("meetings"),taskController.delete);


module.exports=router;