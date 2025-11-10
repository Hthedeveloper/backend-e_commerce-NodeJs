import express from "express";
import { client } from "../config/connection.js";
import { authorize } from "../middleware/Authorize.js";

const router = express.Router();

const createReview = "review have been created";
const updateReview = "review has been updated";

router.post("/add", authorize("user"), async (req, res) => {
  try {
    const { id, product_id, rating, comment } = req.body;
    const user_id = req.user.id

    let reviewId;

    if (id) {
      const data = await client.query(
        `UPDATE review SET 
            rating = $1, 
            comment = $2
            WHERE id = $3`,
        [rating, comment, id]
      );

      reviewId = id;
    } else {
      const data = await client.query(
        `INSERT INTO 
      review(user_id, product_id, rating, comment) 
      VALUES($1, $2, $3, $4)
      RETURNING *`,
        [user_id, product_id, rating, comment]
      );
      reviewId = data.rows[0].id;
    }

    res.status(200).json({ message: id ? updateReview : createReview });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});

export default router;
