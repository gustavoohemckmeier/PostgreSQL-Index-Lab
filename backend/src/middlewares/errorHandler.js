import { Prisma } from '@prisma/client';
import { AppError } from '../utils/AppError.js';

export function errorHandler(error, request, response, next) {
  if (error instanceof AppError) {
    return response.status(error.statusCode).json({
      message: error.message,
      details: error.details,
    });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    return response.status(409).json({
      message: 'Já existe um registro com um valor único informado.',
      details: 'No laboratório, o caso mais comum é tentar cadastrar um SKU repetido.',
    });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
    return response.status(409).json({
      message: 'Este registro ainda está sendo usado por outro recurso.',
      details: 'Por exemplo: uma categoria não pode ser excluída enquanto possui produtos vinculados.',
    });
  }

  console.error(error);

  return response.status(500).json({
    message: 'Erro interno no servidor.',
  });
}
