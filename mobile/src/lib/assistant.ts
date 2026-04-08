import { AssistantMessage, CampusHubData } from '../types';

function findBestFood(data: CampusHubData) {
  return data.vendors.find((vendor) => vendor.type === 'canteen' && vendor.isOpen);
}

function findPrintShop(data: CampusHubData) {
  return data.vendors.find((vendor) => vendor.type === 'print_shop');
}

function findDoctor(data: CampusHubData) {
  return data.doctorSlots.find((slot) => slot.status === 'available') ?? data.doctorSlots[0];
}

export function generateAssistantReply(input: string, data: CampusHubData): AssistantMessage {
  const lowerInput = input.toLowerCase();
  const foodSpot = findBestFood(data);
  const printShop = findPrintShop(data);
  const doctor = findDoctor(data);

  if (lowerInput.includes('print')) {
    return {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      text: printShop
        ? `${printShop.name} looks like your fastest print option right now. It is ${printShop.zone?.name} side, usually finishes in about ${printShop.averagePrepMinutes} minutes, and is ideal for assignment runs tonight.`
        : 'No print shop is live from the backend right now, but PrintSprint Studio is a strong fallback for tonight’s assignment rush.',
      chips: ['Open print service', 'Show pickup options'],
    };
  }

  if (lowerInput.includes('doctor') || lowerInput.includes('medical') || lowerInput.includes('fever')) {
    return {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      text: doctor
        ? `${doctor.doctorName} is your best bet right now for ${doctor.specialization.toLowerCase()} support. Current queue is ${doctor.queueLength}, and the clinic is in ${doctor.zone?.name}.`
        : 'There is no live doctor slot loaded right now. I would suggest checking the health center or calling campus reception.',
      chips: ['View doctor schedule', 'Show pharmacy'],
    };
  }

  if (
    lowerInput.includes('hungry') ||
    lowerInput.includes('food') ||
    lowerInput.includes('dinner') ||
    lowerInput.includes('lunch')
  ) {
    return {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      text: foodSpot
        ? `${foodSpot.name} is the strongest move right now. It is open, delivers from ${foodSpot.zone?.name}, and usually turns orders around in ${foodSpot.averagePrepMinutes} minutes.`
        : 'Food vendors are not loaded from the backend at the moment, so I would use the quick actions to browse fallback canteen suggestions.',
      chips: ['Show open food spots', 'Cheapest meals', 'Track my order'],
    };
  }

  if (lowerInput.includes('cheap') || lowerInput.includes('budget')) {
    return {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      text: 'For a budget run, I would prioritize hostel store essentials first and use canteen combos with lower delivery fees. The app can steer you toward low-friction pickups and small-ticket orders.',
      chips: ['Open hostel store', 'Under 150 dinner', 'No-delivery options'],
    };
  }

  return {
    id: `assistant-${Date.now()}`,
    role: 'assistant',
    text: `Here is the fastest path from where you are: food from ${foodSpot?.name ?? 'the nearest canteen'}, printing through ${printShop?.name ?? 'the print desk'}, and medical help via ${doctor?.doctorName ?? 'the campus doctor desk'}. Tell me what you want to optimize for, and I’ll narrow it down.`,
    chips: ['Fastest overall', 'Only essentials', 'What is open now?'],
  };
}
