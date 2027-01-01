-- AlterTable
ALTER TABLE "order_items" ADD COLUMN     "artworkFileIds" TEXT[] DEFAULT ARRAY[]::TEXT[];
