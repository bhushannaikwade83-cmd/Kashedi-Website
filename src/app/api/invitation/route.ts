import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    const defaultData = {
      headline: 'Kashedi',
      subheadline: 'Private Invitation',
      description: 'Experience luxury living at its finest. Be among the first to discover our exclusive residential community.',
      imageUrl: '/images/invitation-card.jpg',
      heroImageUrl: '/images/invitation-hero.jpg',
      cta_text: 'Get Early Access',
      cta_link: '/about',
      email_placeholder: 'Enter your email to stay updated'
    };

    return NextResponse.json({
      success: true,
      data: defaultData
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch invitation data' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { headline, subheadline, description, imageUrl, heroImageUrl, cta_text, cta_link, email_placeholder } = body;

    if (!headline || !subheadline || !description) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Invitation updated successfully',
      data: body
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to update invitation' },
      { status: 500 }
    );
  }
}
