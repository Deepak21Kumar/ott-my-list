import { connect, disconnect } from 'mongoose';
import { Genre } from '../src/types/genre.type';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ott-platform';

interface Movie {
  id: string;
  title: string;
  description: string;
  genres: Genre[];
  releaseDate: Date;
  director: string;
  actors: string[];
}

interface TVShow {
  id: string;
  title: string;
  description: string;
  genres: Genre[];
  episodes: Array<{
    episodeNumber: number;
    seasonNumber: number;
    releaseDate: Date;
    director: string;
    actors: string[];
  }>;
}

interface User {
  id: string;
  username: string;
  preferences: {
    favoriteGenres: Genre[];
    dislikedGenres: Genre[];
  };
  watchHistory: Array<{
    contentId: string;
    watchedOn: Date;
    rating?: number;
  }>;
}

const movies: Movie[] = [
  {
    id: 'movie-1',
    title: 'The Dark Knight',
    description: 'Batman faces the Joker in this epic superhero film',
    genres: ['Action', 'Drama'],
    releaseDate: new Date('2008-07-18'),
    director: 'Christopher Nolan',
    actors: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart'],
  },
  {
    id: 'movie-2',
    title: 'Inception',
    description: 'A mind-bending thriller about dreams within dreams',
    genres: ['Action', 'SciFi'],
    releaseDate: new Date('2010-07-16'),
    director: 'Christopher Nolan',
    actors: ['Leonardo DiCaprio', 'Marion Cotillard', 'Tom Hardy'],
  },
  {
    id: 'movie-3',
    title: 'The Shawshank Redemption',
    description: 'Two imprisoned men bond over a number of years',
    genres: ['Drama'],
    releaseDate: new Date('1994-09-23'),
    director: 'Frank Darabont',
    actors: ['Tim Robbins', 'Morgan Freeman'],
  },
  {
    id: 'movie-4',
    title: 'Pulp Fiction',
    description: 'The lives of two mob hitmen, a boxer, and more',
    genres: ['Action', 'Comedy', 'Drama'],
    releaseDate: new Date('1994-10-14'),
    director: 'Quentin Tarantino',
    actors: ['John Travolta', 'Samuel L. Jackson', 'Uma Thurman'],
  },
  {
    id: 'movie-5',
    title: 'The Matrix',
    description: 'A computer hacker learns about the true nature of reality',
    genres: ['Action', 'SciFi'],
    releaseDate: new Date('1999-03-31'),
    director: 'Lana Wachowski',
    actors: ['Keanu Reeves', 'Laurence Fishburne', 'Carrie-Anne Moss'],
  },
];

const tvShows: TVShow[] = [
  {
    id: 'tvshow-1',
    title: 'Breaking Bad',
    description: 'A high school chemistry teacher turned methamphetamine manufacturer',
    genres: ['Drama', 'Action'],
    episodes: [
      {
        episodeNumber: 1,
        seasonNumber: 1,
        releaseDate: new Date('2008-01-20'),
        director: 'Vince Gilligan',
        actors: ['Bryan Cranston', 'Aaron Paul'],
      },
      {
        episodeNumber: 2,
        seasonNumber: 1,
        releaseDate: new Date('2008-01-27'),
        director: 'Vince Gilligan',
        actors: ['Bryan Cranston', 'Aaron Paul'],
      },
    ],
  },
  {
    id: 'tvshow-2',
    title: 'Game of Thrones',
    description: 'Nine noble families fight for control over the lands of Westeros',
    genres: ['Fantasy', 'Drama', 'Action'],
    episodes: [
      {
        episodeNumber: 1,
        seasonNumber: 1,
        releaseDate: new Date('2011-04-17'),
        director: 'Tim Van Patten',
        actors: ['Sean Bean', 'Peter Dinklage', 'Emilia Clarke'],
      },
    ],
  },
  {
    id: 'tvshow-3',
    title: 'The Office',
    description: 'A mockumentary on a group of typical office workers',
    genres: ['Comedy'],
    episodes: [
      {
        episodeNumber: 1,
        seasonNumber: 1,
        releaseDate: new Date('2005-03-24'),
        director: 'Ken Kwapis',
        actors: ['Steve Carell', 'John Krasinski', 'Jenna Fischer'],
      },
    ],
  },
  {
    id: 'tvshow-4',
    title: 'Stranger Things',
    description: 'When a young boy vanishes, a small town uncovers a mystery',
    genres: ['Horror', 'SciFi', 'Drama'],
    episodes: [
      {
        episodeNumber: 1,
        seasonNumber: 1,
        releaseDate: new Date('2016-07-15'),
        director: 'The Duffer Brothers',
        actors: ['Millie Bobby Brown', 'Finn Wolfhard', 'David Harbour'],
      },
    ],
  },
  {
    id: 'tvshow-5',
    title: 'Friends',
    description: 'Follows the personal and professional lives of six friends',
    genres: ['Comedy', 'Romance'],
    episodes: [
      {
        episodeNumber: 1,
        seasonNumber: 1,
        releaseDate: new Date('1994-09-22'),
        director: 'James Burrows',
        actors: ['Jennifer Aniston', 'Courteney Cox', 'Lisa Kudrow'],
      },
    ],
  },
];

const users: User[] = [
  {
    id: 'user-1',
    username: 'john_doe',
    preferences: {
      favoriteGenres: ['Action', 'SciFi'],
      dislikedGenres: ['Horror'],
    },
    watchHistory: [
      {
        contentId: 'movie-1',
        watchedOn: new Date('2023-01-15'),
        rating: 5,
      },
    ],
  },
  {
    id: 'user-2',
    username: 'jane_smith',
    preferences: {
      favoriteGenres: ['Comedy', 'Romance'],
      dislikedGenres: ['Horror', 'Action'],
    },
    watchHistory: [
      {
        contentId: 'tvshow-5',
        watchedOn: new Date('2023-02-20'),
        rating: 4,
      },
    ],
  },
  {
    id: 'user-3',
    username: 'movie_buff',
    preferences: {
      favoriteGenres: ['Drama', 'Fantasy'],
      dislikedGenres: [],
    },
    watchHistory: [],
  },
];

async function seed() {
  try {
    console.log('Connecting to MongoDB...');
    const mongoose = await connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const MovieCollection = db.collection('movies');
    const TVShowCollection = db.collection('tvshows');
    const UserCollection = db.collection('users');
    const MyListCollection = db.collection('mylists');

    console.log('Clearing existing data...');
    await MovieCollection.deleteMany({});
    await TVShowCollection.deleteMany({});
    await UserCollection.deleteMany({});
    await MyListCollection.deleteMany({});

    console.log('Seeding movies...');
    await MovieCollection.insertMany(movies);
    console.log(`Inserted ${movies.length} movies`);

    console.log('Seeding TV shows...');
    await TVShowCollection.insertMany(tvShows);
    console.log(`Inserted ${tvShows.length} TV shows`);

    console.log('Seeding users...');
    await UserCollection.insertMany(users);
    console.log(`Inserted ${users.length} users`);

    console.log('Seeding my lists...');
    const myLists = [
      { userId: 'user-1', contentId: 'movie-1', contentType: 'movie', addedAt: new Date() },
      { userId: 'user-1', contentId: 'movie-2', contentType: 'movie', addedAt: new Date() },
      { userId: 'user-1', contentId: 'tvshow-1', contentType: 'tvshow', addedAt: new Date() },
      { userId: 'user-2', contentId: 'tvshow-5', contentType: 'tvshow', addedAt: new Date() },
      { userId: 'user-2', contentId: 'movie-3', contentType: 'movie', addedAt: new Date() },
    ];
    await MyListCollection.insertMany(myLists);
    console.log(`Inserted ${myLists.length} list items`);

    console.log('Seeding completed successfully!');
    await disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seed();

