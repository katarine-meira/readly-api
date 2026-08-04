import bcrypt from "bcrypt";
import { generateToken } from "../../utils/jwt.js";
import {
  createUser,
  findUserByEmail,
  findUserById,
  findPublicUserById,
  countFollowersByUserId,
  countFollowingByUserId,
  searchUsersByName,
  findFollowingIdsByUserId,
} from "./user.repository.js";

const registerUser = async (name, email, password) => {
  const userExists = await findUserByEmail(email);

  if (userExists) {
    throw new Error("Email já está em uso");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  return createUser({
    name,
    email,
    password: hashedPassword,
  });
};

const loginUser = async (email, password) => {
  const user = await findUserByEmail(email);

  if (!user) {
    throw new Error("Usuário não encontrado");
  }

  const passwordMatch = await bcrypt.compare(password, user.password);

  if (!passwordMatch) {
    throw new Error("Senha inválida");
  }

  const token = generateToken(user);

  return { user, token };
};

const getMeService = async (userId) => {
  const user = await findUserById(userId);

  if (!user) {
    throw new Error("Usuário não encontrado");
  }

  return user;
};

const getPublicUserProfileService = async (userId) => {
  const [user, followersCount, followingCount] = await Promise.all([
    findPublicUserById(userId),
    countFollowersByUserId(userId),
    countFollowingByUserId(userId),
  ]);

  if (!user) {
    throw new Error("Usuário não encontrado");
  }

  const { _count, ...userData } = user;

  return {
    ...userData,
    stats: {
      followers: followersCount,
      following: followingCount,
      reviews: _count.reviews,
      lists: _count.lists,
    },
  };
};

export const updateMyProfileService = async (userId, data) => {
  const { name, username, bio, avatar } = data;

  if (!name || !name.trim()) {
    throw new Error('Nome é obrigatório');
  }

  return prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      name: name.trim(),
      username: username?.trim() || null,
      bio: bio?.trim() || null,
      avatar: avatar || null,
    },
    select: {
      id: true,
      name: true,
      email: true,
      username: true,
      bio: true,
      avatar: true,
      createdAt: true,
    },
  });
};

const searchUsersService = async ({ search, currentUserId }) => {
  if (!search || search.trim().length < 2) {
    throw new Error("Informe pelo menos 2 caracteres para buscar usuários");
  }

  const users = await searchUsersByName({
    search: search.trim(),
    excludeUserId: currentUserId,
  });

  const following = await findFollowingIdsByUserId(currentUserId);

  const followingIds = following.map((item) => item.followingId);

  return users.map((user) => ({
    ...user,
    isFollowing: followingIds.includes(user.id),
  }));
};

export {
  registerUser,
  loginUser,
  getMeService,
  getPublicUserProfileService,
  searchUsersService,
};