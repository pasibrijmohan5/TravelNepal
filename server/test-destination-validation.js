import {
    createDestinationSchema
} from './src/validators/destination.validator.js';

const destination = {
    name: 'Phewa Lake',
    slug: 'phewa-lake',
    shortDescription: 'A beautiful lake in Pokhara.',
    description: 'Phewa Lake is a popular tourist destination in Nepal.',
    category: 'lake',

    location: {
        type: 'Point',
        coordinates: [83.9496, 28.2096],
        province: 'Gandaki Province',
        district: 'Kaski'
    },

    estimatedCost: {
        minimum: 500,
        maximum: 3000,
        currency: 'NPR'
    }
};

const result = createDestinationSchema.safeParse(destination);

if (result.success) {
    console.log('Destination validation successful!');
    console.log(result.data);
} else {
    console.log('Destination validation failed:');
    console.log(result.error.flatten());
}