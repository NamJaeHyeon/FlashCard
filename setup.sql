-- -------------------------------------------------------------
-- FlashCard Application Database Setup Script
-- Target Database System: MySQL / MariaDB
-- -------------------------------------------------------------

-- 1. Database Creation
CREATE DATABASE IF NOT EXISTS `flashcard_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `flashcard_db`;

-- Disable foreign key checks temporarily during setup
SET FOREIGN_KEY_CHECKS = 0;

-- 2. Drop existing tables if they exist (Clean Setup)
DROP TABLE IF EXISTS `Comments`;
DROP TABLE IF EXISTS `Posts`;
DROP TABLE IF EXISTS `CardStudyLogs`;
DROP TABLE IF EXISTS `CardProgresses`;
DROP TABLE IF EXISTS `DeckTags`;
DROP TABLE IF EXISTS `Tags`;
DROP TABLE IF EXISTS `Cards`;
DROP TABLE IF EXISTS `Decks`;
DROP TABLE IF EXISTS `Users`;

-- Enable foreign key checks back
SET FOREIGN_KEY_CHECKS = 1;

-- 3. Table Schemas Creation

-- Users Table
CREATE TABLE `Users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(255) NOT NULL UNIQUE,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Decks Table
CREATE TABLE `Decks` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `is_public` TINYINT(1) DEFAULT 0,
  `user_id` INT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `Users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Cards Table
CREATE TABLE `Cards` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `front_content` TEXT NOT NULL,
  `back_content` TEXT NOT NULL,
  `deck_id` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`deck_id`) REFERENCES `Decks`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Tags Table
CREATE TABLE `Tags` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL UNIQUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- DeckTags Table (N:M Deck-Tag Relationship)
CREATE TABLE `DeckTags` (
  `deck_id` INT NOT NULL,
  `tag_id` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`deck_id`, `tag_id`),
  FOREIGN KEY (`deck_id`) REFERENCES `Decks`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`tag_id`) REFERENCES `Tags`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- CardProgresses Table (Spaced Repetition Scheduler State)
CREATE TABLE `CardProgresses` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `interval` INT DEFAULT 0,
  `ease_factor` FLOAT DEFAULT 2.5,
  `repetitions` INT DEFAULT 0,
  `consecutive_failures` INT DEFAULT 0,
  `next_review_date` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `user_id` INT NOT NULL,
  `card_id` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `Users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`card_id`) REFERENCES `Cards`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `user_card_progress` (`user_id`, `card_id`)
) ENGINE=InnoDB;

-- CardStudyLogs Table (Study session tracking logs)
CREATE TABLE `CardStudyLogs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `quality` TINYINT NOT NULL,
  `response_time` INT NOT NULL, -- in milliseconds
  `previous_interval` INT NOT NULL,
  `previous_ease_factor` FLOAT NOT NULL,
  `previous_repetitions` INT NOT NULL,
  `user_id` INT NOT NULL,
  `card_id` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `Users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`card_id`) REFERENCES `Cards`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Posts Table (Community posts)
CREATE TABLE `Posts` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `content` TEXT NOT NULL,
  `category` ENUM('free', 'tips', 'inquiries') NOT NULL,
  `user_id` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `Users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Comments Table (Post comments)
CREATE TABLE `Comments` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `content` TEXT NOT NULL,
  `post_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`post_id`) REFERENCES `Posts`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `Users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;


-- 4. Initial Seed Data Insertion

-- Insert default tags
INSERT INTO `Tags` (`name`) VALUES 
('Language'), 
('Programming'), 
('Math'), 
('History'), 
('Science');

-- Insert a test system administrator / developer account
-- Password: password123 (bcrypt hash for demo purposes)
INSERT INTO `Users` (`id`, `username`, `email`, `password_hash`) VALUES
(1, 'admin', 'admin@example.com', '$2b$10$7qD57mQ.oK10qW7v3o/DLeq9Z9gqF7j8p3d2w1h0v/uY.G5t6r6uG');

-- Insert a sample public deck
INSERT INTO `Decks` (`id`, `title`, `description`, `is_public`, `user_id`) VALUES
(1, '영어 기초 회화 단어장', '일상 대화에서 가장 자주 쓰이는 필수 영어 단어 모음입니다.', 1, 1);

-- Link tag to deck
INSERT INTO `DeckTags` (`deck_id`, `tag_id`) VALUES
(1, 1); -- Language tag

-- Insert cards into the deck
INSERT INTO `Cards` (`front_content`, `back_content`, `deck_id`) VALUES
('Apple', '사과', 1),
('Banana', '바나나', 1),
('Vibrant', '활기찬, 생생한', 1),
('Alleviate', '완화하다, 경감하다', 1),
('Obsolete', '구식의, 더 이상 사용되지 않는', 1);

-- Insert a sample community post
INSERT INTO `Posts` (`id`, `title`, `content`, `category`, `user_id`) VALUES
(1, '영어 암기 꿀팁 대방출합니다!', '안녕하세요! 영어 단어를 외울 때는 그냥 깜지를 쓰는 것보다 Spaced Repetition(간격 복습)을 활용하는 것이 압도적으로 효율적입니다. 이 사이트에 구축된 반응 속도(RT) 타이머와 Soft Penalty 스케줄러를 믿고, 매일 due 상태가 된 카드들을 꼼꼼하게 복습해 보세요! 화이팅입니다.', 'tips', 1);

-- Insert a comment
INSERT INTO `Comments` (`content`, `post_id`, `user_id`) VALUES
('좋은 꿀팁 감사합니다! 알고리즘이 정말 과학적이네요.', 1, 1);
