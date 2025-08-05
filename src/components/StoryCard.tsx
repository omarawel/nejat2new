import React from 'react';
import Link from 'next/link';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';

interface StoryCardProps {
  title: string;
  story: string;
  href?: string;
}

const StoryCard: React.FC<StoryCardProps> = ({ title, story, href }) => {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow">
        <CardDescription>{story}</CardDescription>
      </CardContent>
      {href && (
        <CardFooter>
          <Button asChild variant="secondary" className="w-full">
            <Link href={href}>Learn More</Link>
          </Button>
        </CardFooter>
      )}
    </Card>
  );
};

export default StoryCard;
