// src/controllers/AuthController.js
import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt, { Secret, SignOptions } from "jsonwebtoken";
import { findByEmail, findByPhone, createUser } from "../models/User";
import { updateUser } from "../models/User"

const JWT_SECRET: Secret = process.env.JWT_SECRET || "supersecretkey";
const JWT_EXPIRES_IN: SignOptions["expiresIn"] = (process.env.JWT_EXPIRES_IN as SignOptions["expiresIn"]) || "7d";

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, phone, password, birthday, address } = req.body;
    const role = "user";
    if (!name || !email || !phone || !password || !role) {
      return res.status(400).json({ message: "Thiếu dữ liệu" });
    }

    const existEmail = await findByEmail(email);
    if (existEmail) {
      return res.status(409).json({ message: "Email đã tồn tại" });
    }

    const existPhone = await findByPhone(phone);
    if (existPhone) {
      return res.status(409).json({ message: "Số điện thoại đã tồn tại" });
    }

    const hashed = await bcrypt.hash(password, 10);
    const id = await createUser(name, email, phone, hashed, birthday, address, role);

    res.status(201).json({ id, name, email, phone, birthday, address, role });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await findByEmail(email);

    if (!user) {
        return res.status(404).json({ message: "Tài khoản không tồn tại" });
      }

      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        return res.status(401).json({ message: "Sai mật khẩu" });
      }

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        birthday: user.birthday,
        address: user.address,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
};


export const updateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id; // lấy từ token middleware
    const { name, email, phone, birthday, address } = req.body;

    //Kiểm tra trùng email (bỏ qua user hiện tại)
    if (email) {
      const existEmail = await findByEmail(email);
      if (existEmail && existEmail.id !== userId) {
        return res.status(409).json({ field: "email", message: "Email đã tồn tại" });
      }
    }

    //Kiểm tra trùng phone (bỏ qua user hiện tại)
    if (phone) {
      const existPhone = await findByPhone(phone);
      if (existPhone && existPhone.id !== userId) {
        return res.status(409).json({ field: "phone", message: "Số điện thoại đã tồn tại" });
      }
    }

    await updateUser(userId, { name, email, phone, birthday, address });

    res.json({ message: "Cập nhật thành công" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
};
