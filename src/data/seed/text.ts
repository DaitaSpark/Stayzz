/** Text banks for generated content: handles, notes, tips. All fictional. */

export const handleParts = {
  a: ['Corner', 'Quiet', 'Road', 'Night', 'Lobby', 'Suite', 'Pillow', 'Jet', 'Late', 'Early', 'Window', 'Hallway', 'Sleepy', 'Ice', 'Room', 'Travel', 'Mile', 'Key', 'Snooze', 'Carry', 'Desk', 'Sunny', 'Mini', 'Turndown'],
  b: ['Hunter', 'Plz', 'Warrior', 'Owl', 'Lurker', 'Sage', 'Pilot', 'Lag', 'Checkout', 'Bird', 'Seeker', 'Walker', 'Nomad', 'Scout', 'Card', 'Dreamer', 'Hopper', 'Fan', 'Critic', 'Ninja', 'Pro', 'Bunny'],
};

/** Notes keyed by tag id — picked when a report has that tag. */
export const tagNotes: Record<string, string[]> = {
  'ice-machine': [
    'Ice machine is right by the door. It clunks and hums all night long.',
    'Could hear the ice machine dropping cubes every half hour. Bring earplugs.',
  ],
  'elevator-noise': [
    'Elevator dings all night and you can hear people waiting in the hall.',
    'Right next to the elevator bank. Constant whoosh and chatter.',
  ],
  'street-noise': [
    'Low floor facing the street. Sirens and traffic until 2am.',
    'Street noise is real on this side. Ask for a higher floor.',
  ],
  'thin-walls': ['Walls are thin. Heard the neighbor’s TV clearly.', 'Could hear every conversation next door.'],
  'connecting-door-noise': ['The connecting door lets every sound through. Ask for a room without one.'],
  'ac-broken': ['AC barely worked. Room was stuffy all night and engineering couldn’t fix it.'],
  'musty-smell': ['Room has a musty smell that never really went away.'],
  'smoke-smell': ['Faint smoke smell in the curtains even though it’s a non-smoking floor.'],
  'weak-water-pressure': ['Lovely room but the shower pressure is weak. Takes forever to rinse.'],
  'great-view': ['The view is fantastic, especially at night. Worth asking for.', 'Wake up to a great view. Curtains open, coffee in hand.'],
  'corner-room': ['Corner room with windows on two sides. Feels huge.', 'Corner rooms here are the move. More light, fewer neighbors.'],
  'dead-quiet': ['Dead quiet. Slept like a rock.', 'Barely heard a thing all night. Perfect for light sleepers.'],
  'comfy-bed': ['The bed is ridiculously comfy. Best sleep of the trip.'],
  'water-view': ['Gorgeous water view from the bed. Sunrise was unreal.'],
  spacious: ['Very spacious for the price. Room to spread out.'],
  'great-shower': ['Great shower, hot water instantly and strong pressure.'],
  'ac-works-great': ['AC works great now. Cool and quiet.'],
  'parking-lot-view': ['View is straight onto the parking lot. Not the end of the world but not pretty.'],
};

export const genericNotes: Record<'good' | 'bad' | 'ugly', string[]> = {
  good: [
    'Would happily ask for this room again.',
    'Clean, quiet, and comfortable. No complaints.',
    'Solid room. Everything just worked.',
  ],
  bad: [
    'Fine for a night or two, but there is a catch.',
    'Decent room overall, a couple of annoyances.',
    'It was okay. Ask for something better if you can.',
  ],
  ugly: [
    'Asked to switch rooms after the first night.',
    'Avoid if you can. Not a restful stay.',
    'Would not book this room again.',
  ],
};

export const photoCaptions = ['Bathroom', 'View', 'Bed', 'Room', 'Desk', 'Window'];
