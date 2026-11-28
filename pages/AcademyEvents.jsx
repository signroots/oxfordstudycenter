import React from 'react';
import CollectionPage from '../components/site/CollectionPage';
export default function AcademyEvents({ gallery = false }) { return <CollectionPage kind={gallery ? 'gallery' : 'events'} />; }
