FROM node:20-alpine

WORKDIR /app

COPY src/package.json .
RUN npm install

COPY src .
COPY skypulse.db .

EXPOSE 3000

CMD ["npm","start"]
