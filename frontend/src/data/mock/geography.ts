import { GeographyNode } from '../../types';

export const GEOGRAPHY_DATA: GeographyNode[] = [
  {
    id: 'all-zone',
    name: 'All Zone',
    type: 'zone',
    children: [
      {
        id: 'north',
        name: 'North',
        type: 'zone',
        children: [
          { id: 'delhi', name: 'Delhi', type: 'region' },
          { id: 'haryana', name: 'Haryana', type: 'region' },
          { id: 'rajasthan', name: 'Rajasthan', type: 'region' },
          { id: 'punjab', name: 'Punjab', type: 'region' },
          { id: 'hp', name: 'HP', type: 'region' },
          {
            id: 'jk',
            name: 'J&K',
            type: 'region',
            children: [
              { id: 'jammu-depot', name: 'Jammu Depot', type: 'depot' },
              { id: 'srinagar-depot', name: 'Srinagar Depot', type: 'depot' },
            ],
          },
        ],
      },
      {
        id: 'south',
        name: 'South',
        type: 'zone',
        children: [
          { id: 'kerala', name: 'Kerala', type: 'region' },
          { id: 'karnataka-east', name: 'Karnataka East', type: 'region' },
          { id: 'karnataka-west', name: 'Karnataka West', type: 'region' },
          { id: 'tamilnadu-north', name: 'Tamilnadu North', type: 'region' },
          { id: 'tamilnadu-south', name: 'Tamilnadu South', type: 'region' },
          { id: 'chennai', name: 'Chennai', type: 'region' },
        ],
      },
      {
        id: 'west',
        name: 'West',
        type: 'zone',
        children: [
          { id: 'chattisgarh', name: 'Chattisgarh', type: 'region' },
          { id: 'gujarat-north', name: 'Gujarat North', type: 'region' },
          { id: 'gujarat-south', name: 'Gujarat South', type: 'region' },
          { id: 'maharashtra-north', name: 'Maharashtra North', type: 'region' },
          { id: 'maharashtra-south', name: 'Maharashtra South', type: 'region' },
          { id: 'mumbai', name: 'Mumbai', type: 'region' },
        ],
      },
      {
        id: 'east',
        name: 'East',
        type: 'zone',
        children: [
          { id: 'west-bengal', name: 'West Bengal', type: 'region' },
          { id: 'kolkata', name: 'Kolkata', type: 'region' },
          { id: 'odisha', name: 'Odisha', type: 'region' },
          { id: 'andhra-pradesh', name: 'Andhra Pradesh', type: 'region' },
          { id: 'telangana', name: 'Telangana', type: 'region' },
        ],
      },
      {
        id: 'central',
        name: 'Central',
        type: 'zone',
        children: [
          { id: 'up-east', name: 'UP East', type: 'region' },
          { id: 'up-central', name: 'UP Central', type: 'region' },
          { id: 'mp-west', name: 'Madhya Pradesh West', type: 'region' },
          { id: 'mp-east', name: 'Madhya Pradesh East', type: 'region' },
          { id: 'jharkhand', name: 'Jharkhand', type: 'region' },
          { id: 'bihar-north', name: 'Bihar North', type: 'region' },
          { id: 'bihar-central', name: 'Bihar Central', type: 'region' },
          { id: 'up-west', name: 'UP West', type: 'region' },
        ],
      },
    ],
  },
];
