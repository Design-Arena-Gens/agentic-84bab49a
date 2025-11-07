import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { AutobiographyData, WritingStyle } from '@/lib/types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'demo-key',
});

export async function POST(req: NextRequest) {
  try {
    const { data, style }: { data: AutobiographyData; style: WritingStyle } = await req.json();

    const stylePrompts = {
      emotional: 'Write in a deeply emotional and heartfelt tone, touching the reader\'s heart with genuine feelings.',
      professional: 'Write in a formal, polished, and professional tone suitable for publication.',
      simple: 'Write in a clear, straightforward, and accessible style that anyone can understand.',
      poetic: 'Write in a lyrical, artistic, and poetic style with beautiful metaphors and imagery.',
    };

    const prompt = `
You are a professional autobiography writer. Create a compelling autobiography based on the following information.

Writing Style: ${stylePrompts[style]}

Personal Information:
- Name: ${data.personalInfo?.name}
- Date of Birth: ${data.personalInfo?.dateOfBirth}
- Birthplace: ${data.personalInfo?.birthplace}
- Background: ${data.personalInfo?.background}

Childhood:
${data.childhood?.memories || 'Not provided'}
${data.childhood?.earlyYears || ''}

Education:
${data.education?.schools || 'Not provided'}
${data.education?.experiences || ''}
${data.education?.achievements || ''}

Career:
${data.career?.jobs || 'Not provided'}
${data.career?.accomplishments || ''}
${data.career?.milestones || ''}

Family & Relationships:
${data.family?.relationships || 'Not provided'}
${data.family?.importantPeople || ''}

Life Challenges:
${data.challenges?.difficulties || 'Not provided'}
${data.challenges?.lessons || ''}
${data.challenges?.growth || ''}

Dreams & Beliefs:
${data.dreams?.beliefs || 'Not provided'}
${data.dreams?.values || ''}
${data.dreams?.futureGoals || ''}

Please write a well-structured autobiography (around 1000-1500 words) that weaves these elements together into a cohesive narrative. Make it engaging, authentic, and true to the person's voice.
    `;

    // For demo purposes, if API key is not set, return a sample story
    if (process.env.OPENAI_API_KEY === 'demo-key' || !process.env.OPENAI_API_KEY) {
      const demoStory = generateDemoStory(data, style);
      return NextResponse.json({ story: demoStory });
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a professional autobiography writer who creates compelling life stories.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    const story = completion.choices[0]?.message?.content || 'Failed to generate story.';

    return NextResponse.json({ story });
  } catch (error: any) {
    console.error('Story generation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate story' },
      { status: 500 }
    );
  }
}

function generateDemoStory(data: AutobiographyData, style: WritingStyle): string {
  const name = data.personalInfo?.name || 'This person';

  return `${name}: A Life's Journey

${data.personalInfo?.background || 'Every life has a story, and this is mine.'}

Growing up in ${data.personalInfo?.birthplace || 'a place full of memories'}, I learned early on that life is a tapestry woven from countless moments, both big and small. ${data.childhood?.memories || 'My childhood was filled with experiences that would shape who I am today.'}

Education opened doors I never knew existed. ${data.education?.experiences || 'Through years of learning and growth, I discovered my passions and built the foundation for my future.'}

My career journey has been one of continuous evolution. ${data.career?.jobs || 'Each role taught me valuable lessons and helped me understand my true calling.'} ${data.career?.accomplishments || 'Along the way, I achieved milestones that once seemed impossible.'}

The people in my life have been my greatest blessing. ${data.family?.relationships || 'Family and friends have stood by me through thick and thin, providing love, support, and inspiration.'}

Life has not always been easy. ${data.challenges?.difficulties || 'I have faced obstacles that tested my resolve and pushed me to my limits.'} But through these challenges, I discovered my inner strength. ${data.challenges?.lessons || 'Every setback taught me something valuable about resilience, courage, and the human spirit.'}

Looking forward, I carry with me the wisdom of experience and the hope of tomorrow. ${data.dreams?.beliefs || 'I believe in the power of perseverance, the importance of kindness, and the endless possibilities that life offers.'} ${data.dreams?.futureGoals || 'My journey continues, and I embrace whatever comes next with an open heart and a determined spirit.'}

This is my story—a story of growth, challenges, love, and dreams. It's a story that continues to unfold with each passing day.`;
}
