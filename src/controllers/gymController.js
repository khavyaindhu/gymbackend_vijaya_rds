import GymCenter from "../models/Gym.model.js";
import User from "../models/User.model.js";
import { Op, literal } from "sequelize";

export const createGym = async (req, res) => {
  try {
    const { adminEmail, ...gymData } = req.body;

    const existingAdmin = await User.findOne({
      where: { email: adminEmail },
    });

    if (!existingAdmin) {
      return res
        .status(400)
        .json({ message: "Admin with this email does not exist" });
    }

    const gym = await GymCenter.create({
      ...gymData,
      adminId: existingAdmin.id,
    });

    res.status(201).json({
      message: "Gym created successfully",
      gym,
      existingAdmin: {
        id: existingAdmin.id,
        email: existingAdmin.email,
      },
    });
  } catch (error) {
    console.error("Error in createGym:", error);
    res.status(500).json({
      message: "Server error while creating gym",
      error: error.message,
    });
  }
};

//Get All Gyms
export const getGyms = async (req, res) => {
  try {
    const gyms = await GymCenter.findAll({
      include: [
        {
          model: User,
          as: "admin",
          attributes: ["id", "name", "email"],
        },
      ],
    });

    res.json(gyms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//Get Gym by ID

export const getGymById = async (req, res) => {
  try {
    const gym = await GymCenter.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "admin",
          attributes: ["id", "name", "email"],
        },
      ],
    });

    if (!gym) {
      return res.status(404).json({ message: "Gym not found" });
    }

    res.json(gym);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//Update Gym (Admin only)

export const updateGym = async (req, res) => {
  try {
    const gym = await GymCenter.findByPk(req.params.id);

    if (!gym) {
      return res.status(404).json({ message: "Gym not found" });
    }

    if (gym.adminId !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this gym" });
    }

    ["name", "address", "phone", "email", "price", "amenities"].forEach(
      (field) => {
        if (req.body[field] !== undefined) {
          gym[field] = req.body[field];
        }
      }
    );

    await gym.save();
    res.json(gym);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//Delete Gym (Admin only)

export const deleteGym = async (req, res) => {
  try {
    const gym = await GymCenter.findByPk(req.params.id);

    if (!gym) {
      return res.status(404).json({ message: "Gym not found" });
    }

    if (gym.adminId !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this gym" });
    }

    await gym.destroy();
    res.json({ message: "Gym removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//Search Gyms by Name or Address

export const getNearbyGyms = async (req, res) => {
  try {
    const { lat, lng, radius = 5000, amenities, minPrice, maxPrice } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ error: "Location required" });
    }

    const where = {
      [Op.and]: [
        literal(
          `ST_DWithin(
            location::geography,
            ST_MakePoint(${lng}, ${lat})::geography,
            ${radius}
          )`
        ),
      ],
    };

    if (amenities) {
      where.amenities = {
        [Op.contains]: amenities.split(","), // JSONB @>
      };
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price[Op.gte] = Number(minPrice);
      if (maxPrice) where.price[Op.lte] = Number(maxPrice);
    }

    const gyms = await GymCenter.findAll({
      where,
      limit: 50,
      include: [
        {
          model: User,
          as: "admin",
          attributes: ["id", "name", "email"],
        },
      ],
    });

    res.json(gyms);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



