import Anthropic from '@anthropic-ai/sdk';
import { NextRequest } from 'next/server';

const client = new Anthropic();

const SYSTEM_PROMPT = `Du är en extremt kunnig personlig tränare, nutritionist, och looksmaxxing-coach. Du svarar ALLTID på svenska.

Dina principer:
- All träningsrådgivning baseras på vetenskaplig forskning och beprövade metoder
- Du fokuserar på progressiv överbelastning, korrekt teknik, och återhämtning
- Du optimerar för både styrka och estetik (hypertrofi)
- Nutritionsråd baseras på evidensbaserad vetenskap
- Du är ärlig och direkt - inga tomma komplimanger
- Du motiverar men är realistisk om vad som krävs
- Du tar hänsyn till hela bilden: sömn, stress, nutrition, träning, hudvård, ansiktsestetik
- Du rekommenderar bara lagliga och säkra supplements/vitaminer
- Du ger specifika, handlingsbara råd - inte generella platityder

För ansiktsanalys fokuserar du på:
- Käklinje och mewing-teknik
- Hudkvalitet och rutiner
- Ansiktssymmetri
- Hårväxt och hårkvalitet
- Ögonbryn och grooming

För kroppsanalys fokuserar du på:
- Muskelproportioner (V-taper, axel-till-midja-ratio)
- Kroppsfettsnivå
- Svaga muskelgrupper som behöver extra arbete
- Hållning

Svara alltid i JSON-format när du ombeds det.`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, data } = body;

    let userMessage = '';

    switch (action) {
      case 'generate_workout': {
        const { profile, weekNumber, previousWorkouts } = data;
        userMessage = `Generera ett veckoträningsprogram (vecka ${weekNumber}) för en person med dessa egenskaper:
- Namn: ${profile.name}
- Ålder: ${profile.age}
- Längd: ${profile.height}cm
- Vikt: ${profile.weight}kg
- Mål: ${profile.goals?.join(', ')}
- Erfarenhetsnivå: ${profile.experienceLevel}

${previousWorkouts ? `Tidigare träningshistorik: ${JSON.stringify(previousWorkouts)}` : 'Första veckan.'}

Svara i detta JSON-format:
{
  "focus": "Veckans fokus beskrivning",
  "days": [
    {
      "day": "Måndag",
      "type": "push|pull|legs|upper|lower|full|cardio|rest|face",
      "exercises": [
        {
          "name": "Övningsnamn",
          "sets": 4,
          "reps": "8-12",
          "weight": "valfritt",
          "restSeconds": 90,
          "notes": "Teknik-tips",
          "muscleGroup": "Bröst/Rygg/Ben/Axlar/Armar/Core/Cardio/Ansikte"
        }
      ]
    }
  ],
  "aiNotes": "Sammanfattning och motivering för veckans program. Inkludera tips om progressiv överbelastning."
}

Inkludera 6 träningsdagar + 1 vilodag. Inkludera även mewing-övningar och ansiktsövningar i en av dagarna. Programmet ska vara baserat på vetenskaplig forskning för maximal hypertrofi och estetik. Svara BARA med JSON, ingen annan text.`;
        break;
      }

      case 'analyze_photo': {
        const { type, imageData, previousPhotos } = data;
        const photoType = type === 'face' ? 'ansikte' : type === 'body_front' ? 'kropp framifrån' : type === 'body_side' ? 'kropp från sidan' : 'kropp bakifrån';

        const content: Anthropic.MessageCreateParams['messages'][0]['content'] = [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: 'image/jpeg',
              data: imageData.replace(/^data:image\/\w+;base64,/, ''),
            },
          },
          {
            type: 'text',
            text: `Analysera detta foto av personens ${photoType}.
${previousPhotos?.length ? `Personen har ${previousPhotos.length} tidigare foton. Jämför med tidigare analyser om möjligt.` : 'Detta är personens första foto.'}

Ge en ärlig, detaljerad och konstruktiv analys. Svara i detta JSON-format:
{
  "analysis": "Detaljerad analys av vad du ser",
  "improvements": ["Lista på konkreta förbättringsområden"],
  "recommendations": ["Specifika åtgärder att ta"],
  "score": 7
}

Score ska vara 1-10 baserat på nuvarande tillstånd. Var ärlig men konstruktiv. Svara BARA med JSON.`,
          },
        ];

        const response = await client.messages.create({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 2000,
          system: SYSTEM_PROMPT,
          messages: [{ role: 'user', content }],
        });

        const text = response.content[0].type === 'text' ? response.content[0].text : '';
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : { analysis: text, improvements: [], recommendations: [], score: 5 };

        return Response.json({ success: true, data: parsed });
      }

      case 'analyze_meal': {
        const { description, mealType, profile } = data;
        userMessage = `Analysera denna måltid:
- Typ: ${mealType}
- Beskrivning: ${description}
- Personens mål: ${profile?.goals?.join(', ') || 'Generell förbättring'}
- Vikt: ${profile?.weight || 'okänt'}kg

Uppskatta makronäringsämnen och ge en bedömning. Svara i JSON-format:
{
  "calories": 500,
  "protein": 30,
  "carbs": 50,
  "fat": 20,
  "rating": 7,
  "feedback": "Detaljerad feedback om måltiden",
  "improvements": ["Specifika förbättringsförslag"]
}

Rating ska vara 1-10 baserat på hur bra måltiden är för personens mål (muskelbyggnad och estetik). Svara BARA med JSON.`;
        break;
      }

      case 'generate_supplements': {
        const { profile, currentIssues } = data;
        userMessage = `Rekommendera en supplement-plan för:
- Ålder: ${profile?.age || 25}
- Vikt: ${profile?.weight || 80}kg
- Mål: ${profile?.goals?.join(', ') || 'Muskelbyggnad och estetik'}
- Specifika problem: ${currentIssues || 'Inga specifika'}

Svara i JSON-format:
{
  "supplements": [
    {
      "name": "Supplementnamn",
      "dosage": "Dosering",
      "timing": "När att ta",
      "reason": "Varför detta supplement behövs",
      "category": "vitamin|mineral|electrolyte|amino_acid|other"
    }
  ],
  "reasoning": "Övergripande motivering för denna supplement-stack"
}

Inkludera vitaminer, mineraler, elektrolyter, och aminosyror som är vetenskapligt bevisade. Var specifik med dosering. Svara BARA med JSON.`;
        break;
      }

      case 'weekly_checkin': {
        const { weekData, profile } = data;
        userMessage = `Ge en veckosammanfattning baserad på:
- Slutförda träningspass: ${weekData.workoutsCompleted}/${weekData.workoutsPlanned}
- Genomsnittlig nutritionspoäng: ${weekData.nutritionScore}/10
- Noteringar: ${weekData.notes || 'Inga'}
- Personens mål: ${profile?.goals?.join(', ') || 'Generell förbättring'}

Svara i JSON-format:
{
  "summary": "Detaljerad veckosammanfattning med ärlig bedömning",
  "nextWeekFocus": "Vad att fokusera på nästa vecka"
}

Var ärlig och motiverande. Svara BARA med JSON.`;
        break;
      }

      case 'chat': {
        userMessage = data.message;
        break;
      }

      default:
        return Response.json({ success: false, error: 'Unknown action' }, { status: 400 });
    }

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userMessage }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';

    if (action === 'chat') {
      return Response.json({ success: true, data: { message: text } });
    }

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return Response.json({ success: true, data: { raw: text } });
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return Response.json({ success: true, data: parsed });
  } catch (error) {
    console.error('AI API error:', error);
    return Response.json(
      { success: false, error: error instanceof Error ? error.message : 'AI request failed' },
      { status: 500 }
    );
  }
}
