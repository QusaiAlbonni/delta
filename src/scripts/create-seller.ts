import { createInterface } from 'readline';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UsersService } from '../users/users.service';

// Function to prompt for input from the console
async function getUserInput() {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  const question = (str: string) => new Promise<string>(resolve => rl.question(str, resolve));

  const firstName = await question('Enter first name: ');
  const lastName = await question('Enter last name: ');
  const phone = await question('Enter phone: ');
  const password = await question('Enter password: ');

  rl.close();
  return { firstName, lastName, phone, password };
}

async function createSeller() {
  // Get seller input from the console
  const sellerDto = await getUserInput();
  // Mark the DTO as a seller by setting isSeller to true
  (sellerDto as any).isSeller = true; // if your DTO supports it

  // Create a NestJS application context
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  try {
    // Attempt to create the seller user (isAdmin remains false)
    const sellerUser = await usersService.create(sellerDto, null, false);
    console.log('Seller user created successfully:', sellerUser);
  } catch (error) {
    // If an error occurs, check if a seller with the same phone already exists
    const existingSeller = await usersService.findByPhone(sellerDto.phone);
    if (existingSeller) {
      console.log('Seller user already exists:', existingSeller);
    } else {
      console.error('Error creating seller user:', error);
    }
  }

  // Close the app context
  await app.close();
}

createSeller();
