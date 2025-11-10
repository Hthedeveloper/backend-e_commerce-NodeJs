import express from "express";
import { client } from "../config/connection.js";
import { authorize } from "../middleware/Authorize.js";

const router = express.Router();

const api = process.env.BINDER_API;

const createAddress = "successfully saved";
const updateAddress = "successfully updated";

router.get("/get-province", authorize("user"), async (req, res) => {
  try {
    const response = await fetch(
      `https://api.binderbyte.com/wilayah/provinsi?api_key=${api}`
    );
    const data = await response.json();

    res.status(200).json(data.value);
  } catch (error) {
    console.log(error);
  }
});

router.get("/get-cities/:provinceID", authorize("user"), async (req, res) => {
  try {
    const { provinceID } = req.params;
    const response = await fetch(
      `https://api.binderbyte.com/wilayah/kabupaten?api_key=${api}&id_provinsi=${provinceID}`
    );
    const data = await response.json();

    res.status(200).json(data.value);
  } catch (error) {
    console.log(error);
  }
});

router.get("/get-district/:cityID", authorize("user"), async (req, res) => {
  try {
    const { cityID } = req.params;
    const response = await fetch(
      `https://api.binderbyte.com/wilayah/kecamatan?api_key=${api}&id_kabupaten=${cityID}`
    );
    const data = await response.json();

    res.status(200).json(data.value);
  } catch (error) {
    console.log(error);
  }
});

router.get("/get-village/:villageID", authorize("user"), async (req, res) => {
  try {
    const { villageID } = req.params;
    const response = await fetch(
      `https://api.binderbyte.com/wilayah/kelurahan?api_key=${api}&id_kecamatan=${villageID}`
    );
    const data = await response.json();

    res.status(200).json(data.value);
  } catch (error) {
    console.log(error);
  }
});

router.post("/add-address", authorize("user"), async (req, res) => {
  try {
    const {
      id,
      province_id,
      province,
      city_id,
      city,
      district_id,
      district,
      village_id,
      village,
      detail,
    } = req.body;

    const user_id = req.user.id;

    if (id) {
      await client.query(
        `UPDATE address SET
        province_id = $1,
        province = $2,
        city_id = $3,
        city = $4,
        district_id = $5,
        district = $6,
        village_id = $7,
        village = $8,
        detail = $9
        WHERE id = $10
        `,
        [
          province_id,
          province,
          city_id,
          city,
          district_id,
          district,
          village_id,
          village,
          detail,
          id,
        ]
      );
    } else {
      await client.query(
        `INSERT INTO 
      address(user_id ,province_id, province, city_id, city, district_id, district, village_id, village, detail)
      VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          user_id,
          province_id,
          province,
          city_id,
          city,
          district_id,
          district,
          village_id,
          village,
          detail,
        ]
      );
    }

    res.status(200).json({ message: id ? updateAddress : createAddress });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});

router.delete("/delete/:id", authorize("user"), async(req, res) => {
  try {
    await client.query(`DELETE FROM address WHERE id = $1`, [req.params.id])

    res.status(200).json({message: `successfully deleted address`})
  } catch (error) {
    console.log(error)
    res.status(500).json({message: error.message})
  }
})

router.get("/get/:user_id", authorize("user"), async(req, res) => {
  try {

    const {user_id} = req.params

    const data =  await client.query(`SELECT * FROM address WHERE user_id = $1`, [user_id])

    res.status(200).json(data.rows)
  } catch (error) {
    console.log(error)
    res.status(500).json({message: error.message})
  }
})

export default router;
