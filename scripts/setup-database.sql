-- =====================================================
-- TRAVEL AGENCY DATABASE SETUP SCRIPT
-- Database: creaostq_arraid
-- =====================================================

-- Create trips table for tour offers
CREATE TABLE IF NOT EXISTS `trips` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `destination` VARCHAR(255) NOT NULL,
  `description` LONGTEXT,
  `price` DECIMAL(10, 2) NOT NULL,
  `location` VARCHAR(100),
  `startDate` DATE,
  `endDate` DATE,
  `maxParticipants` INT DEFAULT 0,
  `currentBookings` INT DEFAULT 0,
  `image` LONGBLOB,
  `imageType` VARCHAR(50),
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_destination` (`destination`),
  INDEX `idx_location` (`location`),
  INDEX `idx_createdAt` (`createdAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create bookings table for customer reservations
CREATE TABLE IF NOT EXISTS `bookings` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tripId` INT NOT NULL,
  `tripTitle` VARCHAR(255) NOT NULL,
  `fullName` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(20) NOT NULL,
  `guests` INT NOT NULL DEFAULT 1,
  `totalPrice` DECIMAL(10, 2) NOT NULL,
  `status` ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`tripId`) REFERENCES `trips`(`id`) ON DELETE CASCADE,
  INDEX `idx_tripId` (`tripId`),
  INDEX `idx_email` (`email`),
  INDEX `idx_createdAt` (`createdAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create messages table for contact form submissions
CREATE TABLE IF NOT EXISTS `messages` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `fullName` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(20),
  `subject` VARCHAR(255),
  `message` LONGTEXT NOT NULL,
  `status` ENUM('unread', 'read', 'archived') DEFAULT 'unread',
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_email` (`email`),
  INDEX `idx_status` (`status`),
  INDEX `idx_createdAt` (`createdAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create gallery_images table for trip photos
CREATE TABLE IF NOT EXISTS `gallery_images` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tripId` INT,
  `title` VARCHAR(255),
  `description` TEXT,
  `image` LONGBLOB,
  `imageType` VARCHAR(50),
  `uploadedAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`tripId`) REFERENCES `trips`(`id`) ON DELETE CASCADE,
  INDEX `idx_tripId` (`tripId`),
  INDEX `idx_uploadedAt` (`uploadedAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add some sample trips data (optional)
INSERT INTO `trips` (`title`, `destination`, `description`, `price`, `location`, `startDate`, `endDate`, `maxParticipants`) 
VALUES 
  ('Morocco Adventure Tour', 'Morocco', 'Explore the stunning landscapes of Morocco including deserts, mountains, and coastal cities', 1200.00, 'tangier', '2024-12-01', '2024-12-08', 20),
  ('Marrakech City Tour', 'Marrakech', 'Experience the vibrant culture, historic medinas, and beautiful palaces of Marrakech', 800.00, 'marrakech', '2024-12-10', '2024-12-12', 15),
  ('Sahara Desert Expedition', 'Sahara', 'Unforgettable desert experience with camping under the stars', 950.00, 'desert', '2024-12-15', '2024-12-18', 25);
