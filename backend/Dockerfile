FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma
RUN npm install
RUN npm run prisma:generate

COPY src ./src

EXPOSE 3333

CMD ["npm", "start"]
