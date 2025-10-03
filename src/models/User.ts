import db from "../config/db";

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  password: string;
  birthday: string;
  address: string;
  role: string;
  created_at: Date;
}

export const findByEmail = async (email: string): Promise<User | undefined> => {
  const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
  return (rows as User[])[0];
};

export const findByPhone = async (phone: string): Promise<User | undefined> => {
  const [rows] = await db.query("SELECT * FROM users WHERE phone = ?", [phone]);
  return (rows as User[])[0];
};

//lưu thông tin người dùng mới
export const createUser = async (
  name: string,
  email: string,
  phone: string,
  password: string,
  birthday: string,
  address: string,
  role: string
): Promise<number> => {
  const [result] = await db.query(
    `INSERT INTO users (name, email, phone, password, birthday, address, role, created_at) 
     VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
    [name, email, phone, password, birthday, address, role]
  );
  return (result as any).insertId;
};

//cập nhật thông tin người dùng
export const updateUser = async (
  id: number,
  { name, email, phone, birthday, address }: { name: string; email: string; phone: string; birthday: string; address: string }
): Promise<void> => {
  await db.query(
    "UPDATE users SET name = ?, email = ?, phone = ?, birthday = ?, address = ? WHERE id = ?",
    [name, email, phone, birthday, address, id]
  );
};



