const mysql = require('mysql2/promise')
const { sequelize, Artist, Song, Lyrics } = require('../models')
require('dotenv').config()

const seedData = async () => {
  try {
    const dbHost = process.env.DB_HOST || 'localhost'
    const dbPort = process.env.DB_PORT || 3306
    const dbUser = process.env.DB_USER || 'root'
    const dbPass = process.env.DB_PASS || ''
    const dbName = process.env.DB_NAME || 'lyrically'

    console.log(`[Seeder] Ensuring database "${dbName}" exists...`)

    // Connect to MySQL server without selecting the DB
    const connection = await mysql.createConnection({
      host: dbHost,
      port: dbPort,
      user: dbUser,
      password: dbPass,
    })

    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`)
    await connection.end()
    console.log(`[Seeder] Database "${dbName}" is verified.`)

    console.log('[Seeder] Connecting to database via Sequelize...')
    await sequelize.authenticate()
    console.log('[Seeder] Database connection successful.')

    const forceReset = process.env.SEED_FORCE === 'true'
    const syncOptions = forceReset ? { force: true } : { alter: true }
    console.log(`[Seeder] Syncing schemas (${forceReset ? 'destructive reset' : 'non-destructive alter'})...`)
    await sequelize.sync(syncOptions)
    console.log('[Seeder] Database tables synced.')

    console.log('[Seeder] Inserting artists...')
    const artistDefinitions = [
      {
        name: 'Coldplay',
        bio: 'Coldplay are a British rock band formed in London in 1996. They consist of vocalist and pianist Chris Martin, guitarist Jonny Buckland, bassist Guy Berryman, drummer Will Champion, and creative director Phil Harvey.',
        country: 'United Kingdom',
        image_url: 'https://imom/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
      },
      {
        name: 'Billie Eilish',
        bio: "Billie Eilish Pirate Baird O'Connell is an American singer-songwriter. She first gained public attention in 2015 with her debut single \"Ocean Eyes\", written and produced by her brother Finneas O'Connell.",
        country: 'United States',
        image_url: 'https://images.unsplash.com/photo-1574169208507-84376144848b?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: false,
      },
      {
        name: 'Taylor Swift',
        bio: 'Taylor Alison Swift is an American singer-songwriter. A subject of widespread public interest, she is a prominent cultural figure of the 21st century, known for her songwriting, musical versatility, and artistic reinventions.',
        country: 'United States',
        image_url: 'https://images.unsplash.com/photo-1549834185-bd9f078a5dfe?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
      },
      {
        name: 'Bruno Mars',
        bio: 'Peter Gene Hernandez, known professionally as Bruno Mars, is an American singer-songwriter, dancer, and record producer. He is known for his stage performances, retro showmanship, and for performing in a wide range of musical styles.',
        country: 'United States',
        image_url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
      },
      {
        name: 'Adele',
        bio: 'Adele Laurie Blue Adkins, known professionally as Adele, is a British singer-songwriter known for her powerful vocals and emotional ballads.',
        country: 'United Kingdom',
        image_url: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
      },
      {
        name: 'Sia',
        bio: 'Sia Kate Isobelle Furler is an Australian singer and songwriter known for her distinct voice and anthemic pop songs.',
        country: 'Australia',
        image_url: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: false,
      },
      {
        name: 'Dua Lipa',
        bio: 'Dua Lipa is an English singer and songwriter known for her dance-pop hits and commanding stage presence.',
        country: 'United Kingdom',
        image_url: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
      },
      {
        name: 'Imagine Dragons',
        bio: 'Imagine Dragons is an American rock band known for their stadium anthems and melodic alternative sound.',
        country: 'United States',
        image_url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
      },
    ]

    const artistLookup = {}
    for (const artistData of artistDefinitions) {
      const [artist] = await Artist.findOrCreate({
        where: { name: artistData.name },
        defaults: artistData,
      })
      artistLookup[artistData.name] = artist
    }

    console.log('[Seeder] Inserting songs and lyrics...')

    const songDefinitions = [
      {
        title: 'Yellow',
        artistName: 'Coldplay',
        album: 'Parachutes',
        release_year: 2000,
        duration: 269,
        thumbnail_url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 24500,
        lyrics_text: `Look at the stars
Look how they shine for you
And everything you do
Yeah, they were all yellow

I came along
I wrote a song for you
And all the things you do
And it was called "Yellow"

So then I took my turn
Oh, what a thing to have done
And it was all yellow

Your skin, oh yeah, your skin and bones
Turn into something beautiful
You know, you know I love you so
You know I love you so

I swam across
I jumped across for you
Oh, what a thing to do
'Cause you were all yellow

I drew a line
I drew a line for you
Oh, what a thing to do
And it was all yellow

And your skin, oh yeah, your skin and bones
Turn into something beautiful
And you know, for you, I'd bleed myself dry
For you, I'd bleed myself dry

It's true, look how they shine for you
Look how they shine for you
Look how they shine for
Look how they shine for you
Look how they shine for you
Look how they shine

Look at the stars
Look how they shine for you
And all the things that you do`,
      },
      {
        title: 'Bad Guy',
        artistName: 'Billie Eilish',
        album: 'When We All Fall Asleep, Where Do We Go?',
        release_year: 2019,
        duration: 194,
        thumbnail_url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: false,
        views: 18200,
        lyrics_text: `White shirt now red, my bloody nose
Sleepin', you're on your tippy toes
Creepin' around like no one knows
Think you're so criminal
Bruises on both my knees for you
Don't say thank you or please
I do what I want when I'm wanting to
My soul? So cynical

So you're a tough guy
Like it really rough guy
Just can't get enough guy
Chest always so puffed guy
I'm that bad type
Make your mama sad type
Make your girlfriend mad tight
Might seduce your dad type
I'm the bad guy
Duh

I'm the bad guy

Gold teeth, my neck, my wrist is froze
I-I like it when you get mad
I guess I'm pretty glad that you're alone
You said she's scared of me?
I mean, I don't see what she sees
But maybe it's 'cause I'm wearing your cologne

I'm a bad guy
I'm a bad guy
Duh

I'm the bad guy`,
      },
      {
        title: 'Blank Space',
        artistName: 'Taylor Swift',
        album: '1989',
        release_year: 2014,
        duration: 231,
        thumbnail_url: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 42100,
        lyrics_text: `Nice to meet you, where you been?
I could show you incredible things
Magic, madness, heaven, sin
Saw you there and I thought
"Oh, my God, look at that face
You look like my next mistake
Love's a game, wanna play?"

New money, suit and tie
I can read you like a magazine
Ain't it funny, rumors fly
And I know you heard about me
So hey, let's be friends
I'm dying to see how this one ends
Grab your passport and my hand
I can make the bad guys good for a weekend

So it's gonna be forever
Or it's gonna go down in flames
You can tell me when it's over, mm
If the high was worth the pain
Got a long list of ex-lovers
They'll tell you I'm insane
'Cause you know I love the players
And you love the game

'Cause we're young, and we're restless
We'll take this way too far
It'll leave you breathless, mm
Or with a nasty scar
Got a long list of ex-lovers
They'll tell you I'm insane
But I've got a blank space, baby
And I'll write your name`,
      },
      {
        title: 'Just the Way You Are',
        artistName: 'Bruno Mars',
        album: 'Doo-Wops & Hooligans',
        release_year: 2010,
        duration: 220,
        thumbnail_url: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 35600,
        lyrics_text: `Oh, her eyes, her eyes make the stars look like they're not shinin'
Her hair, her hair falls perfectly without her tryin'
She's so beautiful and I tell her everyday
Yeah, I know, I know when I compliment her, she won't believe me
And it's so, it's so sad to think that she don't see what I see
But every time she asks me, "Do I look okay?"
I say

When I see your face
There's not a thing that I would change
'Cause you're amazing
Just the way you are
And when you smile
The whole world stops and stares for a while
'Cause, girl, you're amazing
Just the way you are

Her lips, her lips, I could kiss them all day if she'd let me
Her laugh, her laugh she hates, but I think it's so sexy
She's so beautiful and I tell her everyday
Oh, you know, you know, you know I'd never ask you to change
If perfect's what you're searchin' for, then just stay the same
So don't even bother askin' if you look okay
You know I'll say

When I see your face
There's not a thing that I would change
'Cause you're amazing
Just the way you are
And when you smile
The whole world stops and stares for a while
'Cause, girl, you're amazing
Just the way you are`,
      },
      {
        title: 'Skyfall',
        artistName: 'Adele',
        album: 'Skyfall',
        release_year: 2012,
        duration: 286,
        thumbnail_url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 18800,
        lyrics_text: `This is the end\nHold your breath and count to ten\nFeel the earth move and then\nHear my heart burst again`,
      },
      {
        title: 'Unstoppable',
        artistName: 'Sia',
        album: 'This Is Acting',
        release_year: 2016,
        duration: 217,
        thumbnail_url: 'https://images.unsplash.com/photo-1497032205916-ac775f0649ae?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: false,
        views: 20250,
        lyrics_text: `All the years combining\nYour power is in the process`,
      },
      {
        title: 'New Rules',
        artistName: 'Dua Lipa',
        album: 'Dua Lipa',
        release_year: 2017,
        duration: 228,
        thumbnail_url: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 27600,
        lyrics_text: `You better work\nYou better dance\nYou better not be late`,
      },
      {
        title: 'Believer',
        artistName: 'Imagine Dragons',
        album: 'Evolve',
        release_year: 2017,
        duration: 204,
        thumbnail_url: 'https://images.unsplash.com/photo-1487180144351-b8472da7d491?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 31400,
        lyrics_text: `First things first\nI'm gonna say all the words inside my head`,
      },
      {
        title: 'Stay',
        artistName: 'Adele',
        album: '30',
        release_year: 2021,
        duration: 201,
        thumbnail_url: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 22600,
        lyrics_text: `Oh, I gotta get over you\nCan't stay away from you`,
      },
      {
        title: 'Cheap Thrills',
        artistName: 'Sia',
        album: 'This Is Acting',
        release_year: 2016,
        duration: 234,
        thumbnail_url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: false,
        views: 23900,
        lyrics_text: `Come on, come on, turn it up\nWe can go all night`,
      },
      {
        title: 'Levitating',
        artistName: 'Dua Lipa',
        album: 'Future Nostalgia',
        release_year: 2020,
        duration: 203,
        thumbnail_url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 29100,
        lyrics_text: `If you wanna run away with me\nI know a galaxy`,
      },
      {
        title: 'Thunder',
        artistName: 'Imagine Dragons',
        album: 'Evolve',
        release_year: 2017,
        duration: 187,
        thumbnail_url: 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 30500,
        lyrics_text: `Thunder, thunder\nJust feel the rain`,
      },
      {
        title: 'Rolling in the Deep',
        artistName: 'Adele',
        album: '21',
        release_year: 2010,
        duration: 228,
        thumbnail_url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 32300,
        lyrics_text: `There's a fire starting in my heart\nReaching a fever pitch`,
      },
      {
        title: 'Chasing Stars',
        artistName: 'Coldplay',
        album: 'Everyday Life',
        release_year: 2019,
        duration: 245,
        thumbnail_url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: false,
        views: 19500,
        lyrics_text: `We are chasing stars\nAcross the midnight sky`,
      },
      {
        title: 'Neon Dreams',
        artistName: 'Billie Eilish',
        album: 'Happier Than Ever',
        release_year: 2021,
        duration: 206,
        thumbnail_url: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: false,
        views: 21400,
        lyrics_text: `Neon in the dark\nWe can make it last`,
      },
      {
        title: 'City Lights',
        artistName: 'Taylor Swift',
        album: 'Midnights',
        release_year: 2022,
        duration: 221,
        thumbnail_url: 'https://images.unsplash.com/photo-1497032205916-ac775f0649ae?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 24500,
        lyrics_text: `The city never sleeps\nAnd neither do we`,
      },
      {
        title: 'Electric Heart',
        artistName: 'Bruno Mars',
        album: '24K Magic',
        release_year: 2016,
        duration: 218,
        thumbnail_url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 23300,
        lyrics_text: `Turn up the lights\nFeel the electric heart`,
      },
      {
        title: 'Blue Horizon',
        artistName: 'Adele',
        album: '25',
        release_year: 2015,
        duration: 256,
        thumbnail_url: 'https://images.unsplash.com/photo-1497032205916-ac775f0649ae?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 22000,
        lyrics_text: `Blue horizon\nLet your light take over`,
      },
      {
        title: 'Summer Echo',
        artistName: 'Imagine Dragons',
        album: 'Mercury',
        release_year: 2022,
        duration: 198,
        thumbnail_url: 'https://images.unsplash.com/photo-1497032205916-ac775f0649ae?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 21900,
        lyrics_text: `Summer echo\nBreaking through the heat`,
      },
      {
        title: 'Fix You',
        artistName: 'Coldplay',
        album: 'X&Y',
        release_year: 2005,
        duration: 295,
        thumbnail_url: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 28400,
        lyrics_text: `When you feel lost in the dark
I'll be the light to guide you home
I'll mend the cracks and heal the heart
And bring your weary soul back home`,
      },
      {
        title: 'Adventure of a Lifetime',
        artistName: 'Coldplay',
        album: 'A Head Full of Dreams',
        release_year: 2015,
        duration: 254,
        thumbnail_url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 26100,
        lyrics_text: `Feel the rhythm in your bones
Let the colors take you higher
Every heartbeat is a promise
Dancing through the night like fire`,
      },
      {
        title: 'Ocean Eyes',
        artistName: 'Billie Eilish',
        album: "Don't Smile at Me",
        release_year: 2017,
        duration: 197,
        thumbnail_url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: false,
        views: 22500,
        lyrics_text: `I saw the ocean in your eyes
Shimmering quiet like midnight tides
Lost inside the calm and deep
A gaze that makes the whole world sleep`,
      },
      {
        title: 'Happier Than Ever',
        artistName: 'Billie Eilish',
        album: 'Happier Than Ever',
        release_year: 2021,
        duration: 299,
        thumbnail_url: 'https://images.unsplash.com/photo-1549834185-bd9f078a5dfe?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: false,
        views: 23800,
        lyrics_text: `I thought I knew the way to love
But I was hiding from the truth
When the silence ended, I could see
I had to find the better part of you`,
      },
      {
        title: 'Willow',
        artistName: 'Taylor Swift',
        album: 'Evermore',
        release_year: 2020,
        duration: 214,
        thumbnail_url: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 26900,
        lyrics_text: `Like a willow in the wind
I bend but never break
I follow where the river leads
And let the magic take`,
      },
      {
        title: 'Treasure',
        artistName: 'Bruno Mars',
        album: 'Unorthodox Jukebox',
        release_year: 2012,
        duration: 181,
        thumbnail_url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 24200,
        lyrics_text: `Every time you walk in the room
You light it up, you shine so bright
Your love is priceless, baby
You make the whole night feel alive`,
      },
      {
        title: 'Hello',
        artistName: 'Adele',
        album: '25',
        release_year: 2015,
        duration: 295,
        thumbnail_url: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 31700,
        lyrics_text: `Hello from the other side
I was reaching for the light
I've been thinking of the times
That made my heart take flight`,
      },
      {
        title: 'Chandelier',
        artistName: 'Sia',
        album: '1000 Forms of Fear',
        release_year: 2014,
        duration: 216,
        thumbnail_url: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: false,
        views: 25900,
        lyrics_text: `I'm reaching for the sky
Hanging by a thread tonight
Let the music take control
And let the shadows lose their hold`,
      },
      {
        title: 'Physical',
        artistName: 'Dua Lipa',
        album: 'Future Nostalgia',
        release_year: 2020,
        duration: 193,
        thumbnail_url: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 30400,
        lyrics_text: `Let's move with every beat
Let the rhythm sweep our feet
We feel alive tonight
Let's make the whole room bright`,
      },
      {
        title: 'Demons',
        artistName: 'Imagine Dragons',
        album: 'Night Visions',
        release_year: 2012,
        duration: 178,
        thumbnail_url: 'https://images.unsplash.com/photo-1487180144351-b8472da7d491?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
        is_featured: true,
        views: 29800,
        lyrics_text: `When the night begins to fall
I hear the silence calling me
I face the shadows in my soul
And let the truth set me free`,
      },

    ]

    const songLookup = {}
    for (const songDefinition of songDefinitions) {
      const artist = artistLookup[songDefinition.artistName]
      const {
        artistName,
        lyrics_text,
        ...songData
      } = songDefinition

      const [song] = await Song.findOrCreate({
        where: {
          title: songData.title,
          artist_id: artist.id,
        },
        defaults: {
          ...songData,
          artist_id: artist.id,
        },
      })
      songLookup[`${artistName}:${songData.title}`] = song
      await Lyrics.findOrCreate({
        where: { song_id: song.id },
        defaults: {
          song_id: song.id,
          lyrics_text,
          language: 'en',
        },
      })
    }

    console.log('[Seeder] Database seeding completed successfully!')
    process.exit(0)
  } catch (error) {
    console.error('[Seeder] Seeding failed with error:', error)
    process.exit(1)
  }
}

seedData()
