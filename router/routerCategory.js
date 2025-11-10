import express from "express";
import { client } from "../config/connection.js";
import { authorize } from "../middleware/Authorize.js";

const router = express.Router();

router.post("/add-category", authorize("admin"), async (req, res) => {
  try {
    const { name, id } = req.body;

    let data;

    if (id) {
      const data = await client.query(
        `UPDATE category SET name = $1 WHERE id = $2 RETURNING *`,
        [name, id]
      );

      res.status(200).json({ message: "Berhasil diperbarui" });
    } else {
      const data = await client.query(
        `INSERT INTO category(name) VALUES($1) RETURNING *`,
        [name]
      );

      const result = data.rows[0];
      res.status(200).json({ message: "Behasil disimpan", result });
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});

router.get("/get-category", authorize("admin", "user"), async (req, res) => {
  try {
    const data = await client.query(`SELECT * FROM category`);

    res.status(200).json(data.rows);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});

// router.put("/update-category/:id", async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { name } = req.body;

//     await client.query(
//       `UPDATE category SET name = $1 WHERE id = $2 RETURNING *`,
//       [name, id]
//     );

//     res.status(200).json({ message: "Berhasil memperbarui category" });
//   } catch (error) {
//     console.log(error);

//     res.status(500).json({ message: error.message });
//   }
// });

router.delete("/delete-category", authorize("admin"), async (req, res) => {
  try {
    const { id, name } = req.body;

    await client.query(
      id
        ? `DELETE FROM category WHERE id = $1`
        : `DELETE FROM category WHERE name = $1 `,
      [id || name]
    );
    res.status(200).json({ message: "Berhasil menghapus category" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});
export default router;
