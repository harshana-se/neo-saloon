/*
  Warnings:

  - You are about to drop the column `Privileges` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "User" DROP COLUMN "Privileges",
ADD COLUMN     "privileges" TEXT[] DEFAULT ARRAY[]::TEXT[];
