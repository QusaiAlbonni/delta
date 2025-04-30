// test/app.e2e-spec.ts

import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { useContainer } from 'class-validator';
import helmet from 'helmet';
import { UsersService } from '../src/users/users.service';
import { promisify } from 'util';

describe('E2E Tests', () => {
  let app: INestApplication;

  const sleep = promisify(setTimeout);

  // Default user details
  const userDto = {
    firstName: 'John',
    lastName: 'Doe',
    phone: '+9611234567',
    password: 'Str0ngP@ssword!',
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    useContainer(app.select(AppModule), { fallbackOnErrors: true });
    app.use(helmet());
    await app.init();
    await app.listen(3001);
  });

  afterAll(async () => {
    await app.close();
  });

  /**
   * Helper function that activates a user by ID.
   */
  async function activateUser(userId: number) {
    const usersService = app.get(UsersService);
    const user = await usersService.findById(userId);
    if (!user) throw new Error('User not found');
    await usersService.activateUser(user);
  }

  // ---------------------------
  // User Registration
  // ---------------------------
  describe('User Registration', () => {
    it('should register a new user', async () => {
      const response = await request(app.getHttpServer())
        .post('/users')
        .send(userDto)
        .expect(201);

      // Activate the user after creation
      await activateUser(response.body.user.id);

      expect(response.body).toHaveProperty('user');
      expect(response.body.user.phone).toBe(userDto.phone);
    });
  });

  // ---------------------------
  // Authenticated User Actions
  // ---------------------------
  describe('Authenticated User Actions', () => {
    let authToken: string;

    beforeAll(async () => {
      // Ensure the user is activated before login.
      const usersService = app.get(UsersService);
      const user = await usersService.findByPhone(userDto.phone);
      if (!user) throw new Error('User not found');
      await usersService.activateUser(user);

      // Login using the original password
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ phone: userDto.phone, password: userDto.password })
        .expect(200);
      authToken = response.body.access_token;
    });

    it('should retrieve the profile of the logged in user', async () => {
      const response = await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      console.log(response.body);
      expect(response.body.phone).toBe(userDto.phone);
    });

    it('should update user details with profile picture', async () => {
      const response = await request(app.getHttpServer())
        .patch('/users/me')
        .set('Authorization', `Bearer ${authToken}`)
        .field('firstName', 'Updated')
        .field('lastName', 'User')
        .attach('profilePicture', './test/assets/test.png', 'test.png')
        .expect(200);

      expect(response.body.firstName).toBe('Updated');
      expect(response.body.lastName).toBe('User');
    });

    it('should change the authenticated user password', async () => {
      await request(app.getHttpServer())
        .patch('/auth/set-password')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ oldPassword: userDto.password, newPassword: 'goodPassword' })
        .expect(200);
    });

    it('should log out the authenticated user', async () => {
      await request(app.getHttpServer())
        .post('/auth/logout')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);
    });

    it('should fail to retrieve profile after logout', async () => {
      await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(401);
    });
  });

  // ---------------------------
  // Unauthorized Access with a Valid Token
  // ---------------------------
  describe('Unauthorized Access', () => {
    let regularToken: string;

    beforeAll(async () => {
      // Ensure the user is activated before login.
      const usersService = app.get(UsersService);
      const user = await usersService.findByPhone(userDto.phone);
      if (!user) throw new Error('User not found');
      await usersService.activateUser(user);

      // Re-login with the updated password
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ phone: userDto.phone, password: 'goodPassword' })
        .expect(200);
      regularToken = response.body.access_token;
    });

    it('should fail to list all users for a non-admin user', async () => {
      await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${regularToken}`)
        .expect(403);
    });
  });

  // ---------------------------
  // Admin-only Endpoints
  // ---------------------------
  describe('Admin Module', () => {
    let adminToken: string;
    let sellerId: number;

    beforeAll(async () => {
      // Seed an admin user via UsersService.
      const usersService = app.get(UsersService);
      const adminDto = {
        firstName: 'Admin',
        lastName: 'User',
        phone: '+9610000000',
        password: 'Str0ngP@ssword!',
      };
      // The third parameter sets role to ADMIN.
      await usersService.create(adminDto, null, true);

      // Login as admin.
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ phone: adminDto.phone, password: adminDto.password })
        .expect(200);
      adminToken = res.body.access_token;
    });

    it('should list all users for admin', async () => {
      const response = await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(Array.isArray(response.body.items)).toBe(true);
    });

    it('should approve a seller user', async () => {
      const sellerDto = {
        firstName: 'Seller',
        lastName: 'User',
        phone: '+9611111111',
        password: 'Str0ngP@ssword!',
        isSeller: true,
      };

      await sleep(1000);
      const createRes = await request(app.getHttpServer())
        .post('/users')
        .field('firstName', sellerDto.firstName)
        .field('lastName', sellerDto.lastName)
        .field('phone', sellerDto.phone)
        .field('password', sellerDto.password)
        .field('isSeller', sellerDto.isSeller.toString())
        .attach('profilePicture', './test/assets/test.png', 'test.png')
        .expect(201);

      // Activate the seller user after creation.
      await activateUser(createRes.body.user.id);

      const sellerUser = createRes.body.user;
      const sellerToken = createRes.body.access_token;
      sellerId = sellerUser.id;

      console.log('seller: ', sellerUser);

      await request(app.getHttpServer())
        .post('/users/me/docs/bulk')
        .set('Authorization', `Bearer ${sellerToken}`)
        .attach('docs', './test/assets/test.png', 'test.png')
        .attach('docs', './test/assets/test.png', 'test.png')
        .attach('docs', './test/assets/test.png', 'test.png')
        .expect(204);

      await request(app.getHttpServer())
        .patch(`/users/${sellerId}/approve`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
    }, 5000);

    it('should delete a user by admin', async () => {
      // Create a user to be deleted.
      const deleteUserDto = {
        firstName: 'Delete',
        lastName: 'Me',
        phone: '+9619111111',
        password: 'Str0ngP@ssword!',
      };

      await sleep(1000);

      const createRes = await request(app.getHttpServer())
        .post('/users')
        .send(deleteUserDto)
        .expect(201);

      // Activate the user after creation.
      await activateUser(createRes.body.user.id);

      console.log(createRes.body);

      const userToDelete = createRes.body.user;
      const userId = userToDelete.id;

      // Delete the user.
      await request(app.getHttpServer())
        .delete(`/users/${userId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(204);
    });
  });

  // ---------------------------
  // User Self Deletion
  // ---------------------------
  describe('User Self Deletion', () => {
    let tempToken: string;

    beforeAll(async () => {
      const tempUserDto = {
        firstName: 'Temp',
        lastName: 'User',
        phone: '+9613333333',
        password: 'Str0ngP@ssword!',
      };

      await sleep(1000);

      const createRes = await request(app.getHttpServer())
        .post('/users')
        .send(tempUserDto)
        .expect(201);

      // Activate the temporary user.
      await activateUser(createRes.body.user.id);

      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ phone: tempUserDto.phone, password: tempUserDto.password })
        .expect(200);
      tempToken = res.body.access_token;
    });

    it('should delete the authenticated user and prevent further access', async () => {
      await request(app.getHttpServer())
        .delete('/users/me')
        .set('Authorization', `Bearer ${tempToken}`)
        .expect(204);

      // Subsequent requests should fail as the user is deleted.
      await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${tempToken}`)
        .expect(401);
    });
  });
});
