/*
  The exercise library: one entry per exercise, with its full guide.

  group    quads | hams | pull | push | core | shoulder
  position standing | kneeling | sitting | lying
  load     bell (one kettlebell) | pair (one or two kettlebells) | ankle | dumbbell | band | mini-band | body
  sides    2 = done on each side
  areas    how much each area is loaded, 0 (none) to 3 (most)
           feet: 0 no weight, 1 light (heels only, or half the body on one knee), 2 standing on both, 3 standing on one
  ladder   ways to make it harder, in order, before the next weight
  single   the single-leg version to move on to
*/

export const GROUPS = [
  ['quads', 'Quads'], ['hams', 'Hamstrings and glutes'], ['pull', 'Pull'],
  ['push', 'Push'], ['core', 'Core'], ['shoulder', 'Shoulder health']
];

export const LIBRARY = [
  /* ------------------------------ quads ------------------------------ */
  {
    id: 'goblet-squat', name: 'Goblet squat', group: 'quads', position: 'standing', load: 'bell', needs: ['bell'],
    sides: 1, reps: [8, 12], areas: { feet: 2, shoulders: 1, knees: 2 },
    ladder: ['slow', 'pause', 'half'], single: 'single-leg-squat-wall', video: 'kettlebell goblet squat technique',
    setup: [
      'Pick the kettlebell up with two hands and bring it in close to your chest.',
      'Hold the sides of the handle, with your elbows pointing down.',
      'Stand with your feet a little wider than your hips and your toes turned out only slightly.'
    ],
    steps: [
      'Sit your hips back and down.',
      'Go only as low as your knees stay pain-free, and use that same depth every time.',
      'Push the floor away through your heels and mid-foot to stand.',
      'Finish tall, without leaning back.'
    ],
    feel: 'The front of your thighs, and your glutes as you stand up.',
    breathe: 'Breathe in on the way down and out as you stand.',
    cues: ['Heels heavy', 'Knees follow your second and third toes', 'Kettlebell close, chest tall'],
    mistakes: ['Heels lifting, or weight rolling to the front of the foot', 'Knees dropping inwards', 'Going deeper on some reps than others', 'Rounding your lower back at the bottom'],
    protect: {
      feet: 'Keep your weight on your heels and mid-foot. Your toes should stay light enough to wiggle.',
      shoulders: 'Let the kettlebell rest against your chest. Your arms only steady it.',
      knees: 'Stop above any depth that hurts, and keep your feet only slightly turned out.'
    },
    easier: 'Use a lighter kettlebell or squat less deep.',
    harder: 'Lower for 3 seconds, then add a pause at the bottom, then move to the 1.5-rep version.'
  },
  {
    id: 'goblet-squat-one-and-half', name: '1.5-rep goblet squat', group: 'quads', position: 'standing', load: 'bell', needs: ['bell'],
    sides: 1, reps: [6, 10], areas: { feet: 2, shoulders: 1, knees: 2 },
    ladder: ['slow', 'pause'], single: 'single-leg-squat-wall', video: '1.5 rep goblet squat technique',
    setup: [
      'Bring the kettlebell to your chest with two hands and hold the sides of the handle.',
      'Stand with your feet a little wider than your hips and your toes turned out only slightly.'
    ],
    steps: [
      'Squat down to your usual pain-free depth.',
      'Come half-way up.',
      'Go back down to the same depth.',
      'Stand all the way up. That is one rep.'
    ],
    feel: 'The front of your thighs, more strongly than in a normal squat.',
    breathe: 'Breathe in each time you go down and out each time you come up.',
    cues: ['Down, half-way up, down, stand', 'Heels heavy all the way through', 'Same depth both times'],
    mistakes: ['Bouncing out of the bottom', 'Weight moving to the front of the foot at half-way', 'Rushing the half rep', 'Knees drifting inwards as you tire'],
    protect: {
      feet: 'Pause for a moment at half-way and check that your heels are still heavy.',
      shoulders: 'Keep the kettlebell resting on your chest and your elbows down.',
      knees: 'Your knees work for longer here, so choose a depth you could repeat all day.'
    },
    easier: 'Go back to the normal goblet squat with a 3-second lowering.',
    harder: 'Lower for 3 seconds, then pause at the bottom, then try the partial single-leg squat.'
  },
  {
    id: 'goblet-squat-staggered', name: 'Staggered-stance goblet squat', group: 'quads', position: 'standing', load: 'bell', needs: ['bell'],
    sides: 2, reps: [8, 12], areas: { feet: 2, shoulders: 1, knees: 2 },
    ladder: ['slow', 'pause', 'half'], single: 'single-leg-squat-wall', video: 'staggered stance goblet squat both feet flat',
    setup: [
      'Hold the kettlebell at your chest by the sides of the handle.',
      'Stand with your feet hip-width apart.',
      'Slide one foot back until its middle is level with the heel of your front foot. Keep both feet flat.'
    ],
    steps: [
      'Put most of your weight on the front leg. The back foot is there for balance.',
      'Sit your hips back and down to a pain-free depth.',
      'Push through the heel and mid-foot of the front leg to stand.',
      'Finish your reps, then swap feet.'
    ],
    feel: 'The front of the thigh and the glute of your front leg.',
    breathe: 'Breathe in on the way down and out as you stand.',
    cues: ['Both heels stay down', 'Front leg does the work', 'Hips square to the front'],
    mistakes: ['Back heel lifting', 'Feet too far apart, which turns it into a lunge', 'Leaning or twisting to one side', 'Pushing mostly with the back leg'],
    protect: {
      feet: 'If the back heel wants to lift, bring your feet closer together or squat less deep.',
      shoulders: 'Keep the kettlebell on your chest and your elbows down.',
      knees: 'Keep the front knee in line with your second and third toes.'
    },
    easier: 'Go back to the goblet squat with your feet level.',
    harder: 'Lower for 3 seconds, then add a pause, then 1.5 reps, then try the partial single-leg squat.'
  },
  {
    id: 'single-leg-squat-wall', name: 'Partial single-leg squat', group: 'quads', position: 'standing', load: 'bell', needs: ['wall'], optionalLoad: true,
    sides: 2, reps: [6, 12], areas: { feet: 3, shoulders: 1, knees: 2 },
    ladder: ['slow', 'pause'], video: 'partial single leg squat hand on wall',
    setup: [
      'Stand side-on to a solid wall, never the railing, with your near hand flat on it at about chest height.',
      'Stand on the leg nearest the wall. Hold your other foot just off the floor in front of you.',
      'Start with no weight. Later, hold a light kettlebell in the hand away from the wall.'
    ],
    steps: [
      'Sit your hip back and bend the standing knee a little. A small range is plenty.',
      'Stop before any pain, and before your heel feels light.',
      'Push through your heel and mid-foot to stand tall.',
      'Finish your reps, then turn round and do the other leg.'
    ],
    feel: 'The front of the thigh and the side of the hip on your standing leg.',
    breathe: 'Breathe in on the way down and out as you stand.',
    cues: ['Small range, full control', 'Heel stays heavy', 'Knee over your second and third toes'],
    mistakes: ['Going too deep', 'Knee falling inwards', 'Pushing hard on the wall to get up', 'Hip dropping on the lifted side'],
    protect: {
      feet: 'All your weight is on one foot, so skip this on any day your feet are sore.',
      shoulders: 'Keep the hand on the wall below shoulder height, and just rest it there.',
      knees: 'Stay in the top part of the squat. Stop if the knee hurts.'
    },
    easier: 'Rest the heel of your other foot lightly on the floor in front, or use the staggered-stance squat.',
    harder: 'Lower for 3 seconds, then pause at the bottom, then hold a light kettlebell.'
  },
  {
    id: 'wall-sit', name: 'Wall sit', group: 'quads', position: 'standing', load: 'bell', needs: ['wall', 'bell'], optionalLoad: true,
    sides: 1, hold: [20, 45], areas: { feet: 2, shoulders: 0, knees: 2 },
    ladder: ['longer'], video: 'wall sit with weight on lap technique',
    setup: [
      'Stand with your back flat against a solid wall. Never use the railing.',
      'Put your feet about two shoe-lengths in front of the wall, hip-width apart. Check that your shoes and the mat cannot slide.',
      'Hold the kettlebell close to your body with both hands.'
    ],
    steps: [
      'Slide down the wall until your thighs are nearly level, or stay higher if that suits your knees.',
      'Rest the kettlebell on your lap, close to your hips.',
      'Hold still and keep breathing.',
      'To finish, hold the kettlebell to your body and push through your heels to slide back up.'
    ],
    feel: 'The front of your thighs, building steadily.',
    breathe: 'Slow, steady breaths. Never hold your breath.',
    cues: ['Back flat on the wall', 'Shins upright', 'Push through your heels'],
    mistakes: ['Feet too close to the wall', 'Sliding lower than is comfortable', 'Kettlebell sitting on your knees instead of near your hips', 'Holding your breath'],
    protect: {
      feet: 'Push through your heels. Your toes should feel light.',
      shoulders: 'Let your lap carry the kettlebell and keep your shoulders loose.',
      knees: 'Stay higher up the wall if your knees ache.'
    },
    easier: 'Slide down less, or leave the kettlebell out.',
    harder: 'Hold for longer, then use a heavier kettlebell.'
  },
  {
    id: 'reverse-nordic', name: 'Reverse Nordic', group: 'quads', position: 'kneeling', load: 'body', needs: ['mat'],
    sides: 1, reps: [6, 12], areas: { feet: 0, shoulders: 0, knees: 3 },
    ladder: ['slow', 'pause'], video: 'reverse nordic curl beginner technique',
    setup: [
      'Fold your mat double so your knees and shins are well padded.',
      'Kneel tall with your knees hip-width apart and the tops of your feet flat on the mat.',
      'Fold your arms across your chest.'
    ],
    steps: [
      'Squeeze your glutes so your knees, hips and shoulders make one straight line.',
      'Lean back slowly from your knees, all in one piece.',
      'Stop while your knees still feel comfortable, even if that is only a little way.',
      'Use the front of your thighs to pull yourself upright.'
    ],
    feel: 'Work and stretch along the front of your thighs.',
    breathe: 'Breathe in as you lean back and out as you come up.',
    cues: ['One straight line, knees to shoulders', 'Lean from the knees, not the hips', 'Tops of your feet down'],
    mistakes: ['Bending at the hips', 'Arching your lower back', 'Leaning back too far too soon', 'Tucking your toes under'],
    protect: {
      feet: 'The tops of your feet stay flat on the mat. Never tuck your toes.',
      shoulders: 'Keep your arms folded and relaxed.',
      knees: 'Pad your knees well and start with a very small lean.'
    },
    easier: 'Lean back only a hand’s width.',
    harder: 'Lean a little further, then lower for 3 seconds, then pause at the furthest point.'
  },
  {
    id: 'straight-leg-raise', name: 'Lying straight-leg raise', group: 'quads', position: 'lying', load: 'ankle', needs: ['mat', 'ankle'], optionalLoad: true,
    sides: 2, reps: [10, 20], areas: { feet: 0, shoulders: 0, knees: 0 },
    ladder: ['slow', 'pause'], video: 'lying straight leg raise ankle weight quads',
    setup: [
      'Lie on your back with the ankle weight on one leg.',
      'Bend the other knee and rest that foot flat.',
      'Keep the working leg straight with your toes pointing up.'
    ],
    steps: [
      'Tighten the front of your thigh so your knee is straight.',
      'Lift the leg until your two thighs are level.',
      'Pause for a second.',
      'Lower it slowly without letting the knee bend. Finish your reps, then swap legs.'
    ],
    feel: 'The front of your thigh, and the front of your hip.',
    breathe: 'Breathe out as you lift and in as you lower.',
    cues: ['Straighten the knee before you lift', 'Lower back stays down', 'Slow on the way down'],
    mistakes: ['Knee bending as you lift', 'Swinging the leg up', 'Lower back arching off the mat', 'Dropping the leg'],
    protect: {
      feet: 'No weight goes through your feet.',
      shoulders: 'Rest your arms on the mat by your sides.',
      knees: 'The knee stays straight the whole time, so it is loaded very little.'
    },
    easier: 'Take the ankle weight off.',
    harder: 'Lower for 3 seconds, then hold for 2 seconds at the top, then build up to 20 reps.'
  },
  {
    id: 'knee-extension-towel', name: 'Lying knee extension over a towel', group: 'quads', position: 'lying', load: 'ankle', needs: ['mat', 'ankle', 'towel'], optionalLoad: true,
    sides: 2, reps: [10, 20], areas: { feet: 0, shoulders: 0, knees: 1 },
    ladder: ['slow', 'pause'], video: 'short arc quad over towel ankle weight',
    setup: [
      'Lie on your back with the ankle weight on one leg.',
      'Roll up a thick towel and put it under that knee, so the knee is slightly bent.',
      'Bend the other knee and rest that foot flat.'
    ],
    steps: [
      'Keep the back of your knee resting on the towel.',
      'Tighten your thigh and lift your heel until the leg is straight.',
      'Squeeze for 2 seconds.',
      'Lower slowly until your heel touches the mat. Finish your reps, then swap legs.'
    ],
    feel: 'The front of your thigh, just above the knee.',
    breathe: 'Breathe out as you straighten the leg and in as you lower.',
    cues: ['Knee stays on the towel', 'Straighten, then squeeze', 'Toes up'],
    mistakes: ['Lifting the whole leg off the towel', 'Kicking the foot up', 'Skipping the squeeze at the top', 'Dropping the heel'],
    protect: {
      feet: 'No weight goes through your feet.',
      shoulders: 'Rest your arms on the mat by your sides.',
      knees: 'If the last part hurts, stop just short of straight.'
    },
    easier: 'Take the ankle weight off or use a smaller towel.',
    harder: 'Lower for 3 seconds, then hold the squeeze for longer, then build up to 20 reps.'
  },

  {
    id: 'wall-squat', name: 'Sliding wall squat', group: 'quads', position: 'standing', load: 'bell', needs: ['wall', 'bell'], optionalLoad: true,
    sides: 1, reps: [8, 12], areas: { feet: 2, shoulders: 1, knees: 2 },
    ladder: ['slow', 'pause', 'half'], video: 'wall slide squat back against wall technique',
    setup: [
      'Stand with your back flat against a solid wall. Never use the railing.',
      'Put your feet about two shoe-lengths in front of the wall, hip-width apart. Check that your shoes and the mat cannot slide.',
      'Hold the kettlebell at your chest, or start with no weight.'
    ],
    steps: [
      'Slide slowly down the wall with your back flat against it.',
      'Stop at your pain-free depth. Your thighs do not need to be level.',
      'Push through your heels to slide back up.',
      'Finish with your knees soft, not locked.'
    ],
    feel: 'The front of your thighs.',
    breathe: 'Breathe in on the way down and out on the way up.',
    cues: ['Back flat on the wall', 'Push through your heels', 'Same depth every time'],
    mistakes: ['Feet too close to the wall', 'Sliding too low', 'Knees dropping inwards', 'Sliding down too fast'],
    protect: {
      feet: 'Your feet are in front of you, so your weight stays on your heels. Keep your toes light.',
      shoulders: 'Let the kettlebell rest against your chest.',
      knees: 'Slide down less if your knees ache, and keep them in line with your second and third toes.'
    },
    easier: 'Leave the kettlebell out, or slide down only a little way.',
    harder: 'Lower for 3 seconds, then pause at the bottom, then do 1.5 reps.'
  },
  {
    id: 'seated-leg-lift', name: 'Seated leg lift', group: 'quads', position: 'sitting', load: 'ankle', needs: ['mat', 'ankle', 'wall'], optionalLoad: true,
    sides: 2, reps: [8, 15], areas: { feet: 0, shoulders: 0, knees: 0 },
    ladder: ['slow', 'pause'], video: 'seated straight leg raise against wall ankle weight',
    setup: [
      'Sit tall on the mat with your back against a solid wall. Never use the railing.',
      'Put the ankle weight on one leg and stretch that leg out, toes pointing up.',
      'Bend your other knee and rest that foot flat.',
      'Rest your hands on the mat beside your hips.'
    ],
    steps: [
      'Tighten the front of your thigh so your knee is straight.',
      'Lift your heel about a hand’s length off the mat, without leaning back.',
      'Pause for a second.',
      'Lower slowly until your heel touches. Finish your reps, then swap legs.'
    ],
    feel: 'The front of your thigh and the front of your hip. It is harder than it looks.',
    breathe: 'Breathe out as you lift and in as you lower.',
    cues: ['Sit tall', 'Knee stays straight', 'Small, smooth lift'],
    mistakes: ['Leaning back as you lift', 'Knee bending', 'Kicking the leg up', 'Pushing hard on your hands'],
    protect: {
      feet: 'Your feet carry no weight.',
      shoulders: 'Your hands only steady you. Rest them on your lap if that feels better.',
      knees: 'The knee stays straight the whole time, so it is loaded very little.'
    },
    easier: 'Take the ankle weight off, or do the lying straight-leg raise.',
    harder: 'Lower for 3 seconds, then hold for 2 seconds at the top, then build up to 15 reps.'
  },
  {
    id: 'suitcase-squat', name: 'Suitcase squat', group: 'quads', position: 'standing', load: 'bell', needs: ['bell'],
    sides: 2, reps: [8, 12], areas: { feet: 2, shoulders: 1, knees: 2 },
    ladder: ['slow', 'pause', 'half'], video: 'suitcase squat one kettlebell at side technique',
    setup: [
      'Stand the kettlebell on the floor beside one foot.',
      'Push your hips back, bend your knees and pick it up with a flat back.',
      'Stand tall with your feet hip-width apart. The kettlebell hangs by your side like a suitcase, and your other arm is free.'
    ],
    steps: [
      'Sit your hips back and down, keeping both shoulders level.',
      'Go only as low as your knees stay pain-free, and use that same depth every time.',
      'Push the floor away through your heels and mid-foot to stand.',
      'Finish your reps, put the kettlebell down quietly, then swap hands.'
    ],
    feel: 'The front of your thighs and your glutes. The side of your waist away from the kettlebell works to keep you upright.',
    breathe: 'Breathe in on the way down and out as you stand.',
    cues: ['Both shoulders level', 'Heels heavy', 'Knees follow your second and third toes'],
    mistakes: ['Leaning over to one side', 'Standing more on one foot than the other', 'Knees dropping inwards', 'Shrugging the shoulder that holds the weight'],
    protect: {
      feet: 'Share your weight evenly between both feet, on your heels and mid-foot.',
      shoulders: 'Let the arm hang straight, with that shoulder away from your ear.',
      knees: 'Stop above any depth that hurts, and keep your feet only slightly turned out.'
    },
    easier: 'Use a lighter kettlebell or squat less deep.',
    harder: 'Lower for 3 seconds, then add a pause at the bottom, then do 1.5 reps.'
  },
  {
    id: 'band-leg-press', name: 'Band leg press', group: 'quads', position: 'lying', load: 'band', needs: ['mat', 'long-band'],
    sides: 2, reps: [10, 20], areas: { feet: 1, shoulders: 1, knees: 1 },
    ladder: ['slow', 'pause'], video: 'lying resistance band leg press technique',
    setup: [
      'Check the band for small tears, and keep your shoes on.',
      'Lie on your back with your knees bent. Loop the middle of the long band under the arch of one shoe, never round the front of your foot.',
      'Hold one end in each hand above your waist, with your elbows on the mat.',
      'Bring that knee up over your hip with your toes pulled up. Tug gently to check that the band cannot slip off.'
    ],
    steps: [
      'Push your heel up and away from you until your leg is almost straight.',
      'Pause for a second, without locking your knee.',
      'Bend your knee slowly until it is back over your hip.',
      'Finish your reps, then move the band to your other foot.'
    ],
    feel: 'The front of your thigh, and your glute.',
    breathe: 'Breathe out as you push and in as you return.',
    cues: ['Push through your heel', 'Toes pulled up', 'Lower back stays on the mat'],
    mistakes: ['Band creeping towards your toes', 'Letting the band pull your knee back fast', 'Knee dropping inwards', 'Letting go of an end while the band is tight'],
    protect: {
      feet: 'The band presses only on the arch of your shoe. If that bothers your foot, do the lying straight-leg raise instead.',
      shoulders: 'Keep your elbows on the mat, close to your sides.',
      knees: 'Stop just short of straight, and keep your knee in line with your second and third toes.'
    },
    easier: 'Hold the band nearer its ends so it is looser.',
    harder: 'Take 3 seconds to return, then pause for 2 seconds with your leg out, then hold the band a little shorter.'
  },

  /* --------------------- hamstrings and glutes --------------------- */
  {
    id: 'deadlift', name: 'Kettlebell deadlift', group: 'hams', position: 'standing', load: 'pair', needs: ['bell'], twoBells: 'deadlift-two',
    sides: 1, reps: [8, 12], areas: { feet: 2, shoulders: 1, knees: 1 },
    ladder: ['slow', 'pause'], single: 'single-leg-rdl-wall', video: 'kettlebell deadlift technique',
    setup: [
      'Put the kettlebell on the floor between your feet, level with your ankles.',
      'Stand with your feet a little wider than your hips.',
      'With two kettlebells, stand one just outside each foot. They can differ by up to 8 kg.'
    ],
    steps: [
      'Push your hips back, then bend your knees until you can hold the handle.',
      'Make your back long and flat, with your arms straight.',
      'Push through your heels and mid-foot and stand up tall.',
      'Push your hips back again and put the kettlebell down quietly.'
    ],
    feel: 'Your glutes and the backs of your thighs. Your back works to stay still.',
    breathe: 'Breathe in before you lift and out as you stand.',
    cues: ['Hips back first', 'Long, flat back', 'Push the floor away'],
    mistakes: ['Rounding your back', 'Kettlebell too far in front of you', 'Pulling with your arms', 'Leaning back at the top'],
    protect: {
      feet: 'Keep the kettlebell level with your ankles so your weight stays on your heels.',
      shoulders: 'Let your arms hang straight, with your shoulders away from your ears.',
      knees: 'Point your knees the same way as your toes.'
    },
    easier: 'Use a lighter kettlebell, or do the Romanian deadlift with a short range.',
    harder: 'Hold one kettlebell in each hand and swap hands each round. Then lower for 3 seconds, then pause just above the floor.'
  },
  {
    id: 'romanian-deadlift', name: 'Romanian deadlift', group: 'hams', position: 'standing', load: 'pair', needs: ['bell'], twoBells: 'romanian-deadlift-two',
    sides: 1, reps: [8, 12], areas: { feet: 2, shoulders: 1, knees: 1 },
    ladder: ['slow', 'pause', 'half'], single: 'single-leg-rdl-wall', video: 'kettlebell romanian deadlift technique',
    setup: [
      'Stand tall with your feet hip-width apart.',
      'Hold the kettlebell in both hands in front of your thighs, or one in each hand.',
      'Keep your knees soft.'
    ],
    steps: [
      'Push your hips straight back, as if closing a door behind you.',
      'Let the kettlebell travel down close to your legs.',
      'Stop when the backs of your thighs feel tight, usually as your hands pass your knees.',
      'Push through your heels and squeeze your glutes to stand.'
    ],
    feel: 'A stretch, then work, in the backs of your thighs. Your glutes finish the lift.',
    breathe: 'Breathe in on the way down and out as you stand.',
    cues: ['Hips back, not down', 'Kettlebell close to your legs', 'Back stays flat'],
    mistakes: ['Bending your knees into a squat', 'Rounding your back to reach lower', 'Letting the kettlebell drift forwards', 'Weight tipping to the front of the feet'],
    protect: {
      feet: 'If your weight tips forwards, push your hips further back.',
      shoulders: 'Keep your arms straight and your shoulders away from your ears.',
      knees: 'Keep a small, steady bend in your knees.'
    },
    easier: 'Use a lighter kettlebell and a shorter range.',
    harder: 'Hold one kettlebell in each hand and swap hands each round. Then lower for 3 seconds, pause, and move to the single-leg version.'
  },
  {
    id: 'single-leg-rdl-wall', name: 'Single-leg Romanian deadlift', group: 'hams', position: 'standing', load: 'bell', needs: ['wall', 'bell'], optionalLoad: true,
    sides: 2, reps: [6, 12], areas: { feet: 3, shoulders: 1, knees: 1 },
    ladder: ['slow', 'pause'], video: 'single leg romanian deadlift hand on wall kettlebell',
    setup: [
      'Stand side-on to a solid wall, never the railing, with your near hand flat on it at about chest height.',
      'Hold the kettlebell in your other hand.',
      'Stand on the leg nearest the wall with a soft knee. Let your other foot hover just off the floor.'
    ],
    steps: [
      'Push your hips back and let your chest tip forwards.',
      'Reach the lifted leg straight behind you, letting your hand slide down the wall.',
      'Stop when the back of your standing thigh feels tight.',
      'Push through your heel and squeeze your glute to stand. Finish your reps, then turn round.'
    ],
    feel: 'The back of your standing thigh, and that glute.',
    breathe: 'Breathe in as you tip forwards and out as you stand.',
    cues: ['Standing heel heavy', 'Hips face the floor', 'Body and back leg move together'],
    mistakes: ['Hips opening to one side', 'Rounding your back', 'Weight moving to the front of the foot', 'Leaning hard on the wall'],
    protect: {
      feet: 'All your weight is on one foot, so skip this on any day your feet are sore.',
      shoulders: 'Keep the hand on the wall below shoulder height. Let the other arm hang straight.',
      knees: 'Keep the standing knee soft and still.'
    },
    easier: 'Leave the kettlebell out, or do the Romanian deadlift on two feet.',
    harder: 'Lower for 3 seconds, then pause at the bottom, then use a heavier kettlebell.'
  },
  {
    id: 'glute-bridge', name: 'Glute bridge', group: 'hams', position: 'lying', load: 'bell', needs: ['mat'], optionalLoad: true, optionalBand: true,
    sides: 1, reps: [10, 15], areas: { feet: 1, shoulders: 0, knees: 1 },
    ladder: ['slow', 'pause', 'half'], single: 'single-leg-bridge', video: 'floor glute bridge with kettlebell and mini band',
    setup: [
      'Lie on your back with your knees bent and your heels about a hand’s length from your bottom.',
      'Rest the kettlebell on the front of your hips and hold it there with both hands.',
      'If you are using a mini band, put it just above your knees.'
    ],
    steps: [
      'Push through your heels and lift your hips.',
      'Stop when your shoulders, hips and knees make one straight line.',
      'Squeeze your glutes for a second.',
      'Lower slowly to the mat.'
    ],
    feel: 'Your glutes first, then the backs of your thighs.',
    breathe: 'Breathe out as you lift and in as you lower.',
    cues: ['Push through your heels', 'Ribs down', 'Knees stay over your ankles'],
    mistakes: ['Arching your lower back to get higher', 'Pushing through the front of the foot', 'Knees falling inwards', 'Feet too far away'],
    protect: {
      feet: 'Put the load through your heels and keep your toes light.',
      shoulders: 'Rest your upper arms on the mat. Your hands only steady the kettlebell.',
      knees: 'Keep your knees hip-width apart. With a band, press out against it gently.'
    },
    easier: 'Leave out the kettlebell and the band.',
    harder: 'Add the band, then the kettlebell, then both. Then lower for 3 seconds, pause at the top, and move to one leg.'
  },
  {
    id: 'single-leg-bridge', name: 'Single-leg glute bridge', group: 'hams', position: 'lying', load: 'body', needs: ['mat'],
    sides: 2, reps: [8, 15], areas: { feet: 1, shoulders: 0, knees: 1 },
    ladder: ['slow', 'pause', 'half'], video: 'single leg glute bridge technique',
    setup: [
      'Lie on your back with both knees bent and your arms by your sides.',
      'Put one heel about a hand’s length from your bottom.',
      'Straighten the other leg so your two thighs are side by side.'
    ],
    steps: [
      'Push through the heel on the mat and lift your hips.',
      'Stop when your shoulders, hips and knee make one straight line.',
      'Pause for a second with your hips level.',
      'Lower slowly. Finish your reps, then swap legs.'
    ],
    feel: 'The glute and the back of the thigh on the working side.',
    breathe: 'Breathe out as you lift and in as you lower.',
    cues: ['Heel down, toes light', 'Hips stay level', 'Thighs stay side by side'],
    mistakes: ['One hip dropping', 'Arching your lower back', 'Swinging the straight leg to help', 'Pushing through the front of the foot'],
    protect: {
      feet: 'Only the heel pushes. Keep the front of your foot light.',
      shoulders: 'Rest your arms on the mat, palms down.',
      knees: 'Keep the bent knee pointing at the ceiling, not falling in or out.'
    },
    easier: 'Go back to the glute bridge on both feet.',
    harder: 'Lower for 3 seconds, then pause at the top, then do 1.5 reps.'
  },
  {
    id: 'leg-curl', name: 'Face-down leg curl', group: 'hams', position: 'lying', load: 'ankle', needs: ['mat', 'ankle'], optionalLoad: true,
    sides: 2, reps: [10, 20], areas: { feet: 0, shoulders: 0, knees: 1 },
    ladder: ['slow', 'pause', 'half'], video: 'prone leg curl ankle weight at home',
    setup: [
      'Lie face down with your forehead on a folded towel.',
      'Rest your arms by your sides.',
      'Put the ankle weight on one leg and rest the tops of both feet on the mat.'
    ],
    steps: [
      'Press your hips into the mat.',
      'Bend your knee and bring your heel up until your shin is just past upright.',
      'Pause for a second.',
      'Lower slowly until your foot rests on the mat. Finish your reps, then swap legs.'
    ],
    feel: 'The back of your thigh.',
    breathe: 'Breathe out as you bend the knee and in as you lower.',
    cues: ['Hips stay down', 'Heel towards your bottom', 'Slow on the way down'],
    mistakes: ['Hips lifting off the mat', 'Swinging the weight up', 'Letting the foot drop', 'Pointing the knee out to the side'],
    protect: {
      feet: 'Rest the tops of your feet on the mat. Never tuck your toes.',
      shoulders: 'Keep your arms by your sides, not above your head.',
      knees: 'Put a folded towel just above the kneecap if the mat feels hard.'
    },
    easier: 'Take the ankle weight off.',
    harder: 'Lower for 3 seconds, then pause at the top, then build up to 20 reps.'
  },
  {
    id: 'side-lying-leg-raise', name: 'Side-lying leg raise', group: 'hams', position: 'lying', load: 'ankle', needs: ['mat', 'ankle'], optionalLoad: true,
    sides: 2, reps: [10, 20], areas: { feet: 0, shoulders: 1, knees: 0 },
    ladder: ['slow', 'pause', 'half'], video: 'side lying leg raise ankle weight glutes technique',
    setup: [
      'Lie on your side with your head on a folded towel and your lower hand tucked under your cheek.',
      'Bend your lower knee for balance.',
      'Keep your top leg straight and in line with your body, with the ankle weight on it.',
      'Rest your top hand on the mat in front of you.'
    ],
    steps: [
      'Point the toes of your top foot forwards, not up.',
      'Lift the top leg to about 30 degrees, without your hips rolling back.',
      'Pause for a second.',
      'Lower slowly. Finish your reps, then roll over and swap legs.'
    ],
    feel: 'The side of your hip and the outside of your glute.',
    breathe: 'Breathe out as you lift and in as you lower.',
    cues: ['Lead with your heel', 'Toes point forwards', 'Body stays still'],
    mistakes: ['Rolling backwards', 'Toes turning up to the ceiling', 'Leg drifting forwards', 'Swinging the leg'],
    protect: {
      feet: 'No weight goes through your feet.',
      shoulders: 'Keep your lower arm in front of you, never stretched past your head. If lying on one side bothers that shoulder, do a glute bridge with a band instead.',
      knees: 'Keep the top knee straight but not locked hard.'
    },
    easier: 'Take the ankle weight off or lift less high.',
    harder: 'Lower for 3 seconds, then pause at the top, then build up to 20 reps.'
  },

  {
    id: 'romanian-deadlift-staggered', name: 'Staggered-stance Romanian deadlift', group: 'hams', position: 'standing', load: 'bell', needs: ['bell'],
    sides: 2, reps: [8, 12], areas: { feet: 2, shoulders: 1, knees: 1 },
    ladder: ['slow', 'pause', 'half'], single: 'single-leg-rdl-wall', video: 'staggered stance romanian deadlift kettlebell both feet flat',
    setup: [
      'Stand tall with your feet hip-width apart, holding the kettlebell in both hands.',
      'Slide one foot back until its middle is level with the heel of your front foot. Keep both feet flat.',
      'Keep your knees soft and put most of your weight on the front leg.'
    ],
    steps: [
      'Push your hips straight back.',
      'Let the kettlebell travel down close to your front leg.',
      'Stop when the back of your front thigh feels tight, usually as your hands pass your knee.',
      'Push through your front heel and mid-foot to stand. Finish your reps, then swap feet.'
    ],
    feel: 'The back of your front thigh, and the glute on that side.',
    breathe: 'Breathe in on the way down and out as you stand.',
    cues: ['Both heels stay down', 'Hips back, not down', 'Front leg does the work'],
    mistakes: ['Back heel lifting', 'Feet too far apart', 'Hips turning to one side', 'Rounding your back to reach lower'],
    protect: {
      feet: 'Keep both feet flat, with your weight on your heels and mid-foot.',
      shoulders: 'Let your arms hang straight, with your shoulders away from your ears.',
      knees: 'Keep both knees soft. The back knee bends a little more than the front one.'
    },
    easier: 'Go back to the Romanian deadlift with your feet level.',
    harder: 'Lower for 3 seconds, then pause, then do 1.5 reps, then try the single-leg version.'
  },
  {
    id: 'heel-bridge', name: 'Long bridge on your heels', group: 'hams', position: 'lying', load: 'body', needs: ['mat'],
    sides: 1, reps: [8, 15], areas: { feet: 1, shoulders: 0, knees: 1 },
    ladder: ['slow', 'pause'], video: 'long lever glute bridge hamstrings heels toes up',
    setup: [
      'Lie on your back with your arms by your sides, palms down.',
      'Put your heels further away than in a normal bridge, so your knees are only about half bent.',
      'Pull your toes up so that only your heels touch the mat.'
    ],
    steps: [
      'Dig your heels into the mat, as if pulling them towards you.',
      'Lift your hips until your shoulders, hips and knees make one straight line.',
      'Pause for a second.',
      'Lower slowly to the mat.'
    ],
    feel: 'The backs of your thighs, then your glutes.',
    breathe: 'Breathe out as you lift and in as you lower.',
    cues: ['Heels dig in, toes up', 'Ribs down', 'Slow on the way down'],
    mistakes: ['Heels sliding away', 'Arching your lower back', 'Letting your toes drop', 'Rushing the lift'],
    protect: {
      feet: 'Only your heels push. The front of your foot stays off the mat.',
      shoulders: 'Rest your arms on the mat, palms down.',
      knees: 'Bring your heels a little closer if you feel it behind your knees.'
    },
    easier: 'Bring your heels closer, especially if the backs of your thighs cramp, or do the normal glute bridge.',
    harder: 'Lower for 3 seconds, then pause at the top, then slide your heels a little further away.'
  },
  {
    id: 'clamshell', name: 'Clamshell with mini band', group: 'hams', position: 'lying', load: 'mini-band', needs: ['mat', 'mini-band'],
    sides: 2, reps: [12, 20], areas: { feet: 0, shoulders: 1, knees: 0 },
    ladder: ['slow', 'pause'], video: 'clamshell exercise mini band above knees',
    setup: [
      'Put the mini band just above your knees.',
      'Lie on your side with your head on a folded towel and your lower hand tucked under your cheek.',
      'Bend your hips and knees, with your knees and feet stacked.',
      'Rest your top hand on the mat in front of you.'
    ],
    steps: [
      'Keep your feet together.',
      'Lift your top knee, like a clam opening, without rolling your hips back.',
      'Pause for a second.',
      'Lower slowly. Finish your reps, then roll over and swap legs.'
    ],
    feel: 'The side and back of your hip.',
    breathe: 'Breathe out as you open and in as you close.',
    cues: ['Feet stay together', 'Hips stay stacked', 'Slow on the way down'],
    mistakes: ['Rolling backwards', 'Feet coming apart', 'Using a band that is too strong', 'Letting the knee drop'],
    protect: {
      feet: 'No weight goes through your feet.',
      shoulders: 'Keep your lower arm in front of you, never stretched past your head. If lying on one side bothers that shoulder, do a glute bridge with a band instead.',
      knees: 'Keep the band above your knees, not on them.'
    },
    easier: 'Use the lighter mini band, or no band.',
    harder: 'Lower for 3 seconds, then pause at the top, then use the stronger mini band.'
  },
  {
    id: 'suitcase-deadlift', name: 'Suitcase deadlift', group: 'hams', position: 'standing', load: 'bell', needs: ['bell'],
    sides: 2, reps: [8, 12], areas: { feet: 2, shoulders: 1, knees: 1 },
    ladder: ['slow', 'pause'], video: 'suitcase deadlift one kettlebell technique',
    setup: [
      'Stand the kettlebell just outside one foot, level with your ankle.',
      'Stand with your feet hip-width apart and flat.',
      'Let your other arm hang free.'
    ],
    steps: [
      'Push your hips back, then bend your knees until you can hold the handle.',
      'Make your back long and flat, with both shoulders level.',
      'Push through your heels and mid-foot and stand up tall.',
      'Push your hips back again and put the kettlebell down quietly. Finish your reps, then swap hands.'
    ],
    feel: 'Your glutes and the backs of your thighs. The side of your waist away from the kettlebell works to keep you upright.',
    breathe: 'Breathe in before you lift and out as you stand.',
    cues: ['Hips back first', 'Both shoulders level', 'Push the floor away'],
    mistakes: ['Leaning over to one side', 'Rounding your back', 'Twisting to reach the handle', 'Shrugging the weight up'],
    protect: {
      feet: 'Keep the kettlebell level with your ankle so your weight stays on your heels.',
      shoulders: 'Let the arm hang straight, with that shoulder away from your ear.',
      knees: 'Point your knees the same way as your toes.'
    },
    easier: 'Use a lighter kettlebell, or do the kettlebell deadlift with both hands.',
    harder: 'Lower for 3 seconds, then pause just above the floor.'
  },
  {
    id: 'kneeling-hip-hinge', name: 'Kneeling hip hinge', group: 'hams', position: 'kneeling', load: 'bell', needs: ['mat', 'bell'],
    sides: 1, reps: [8, 15], areas: { feet: 0, shoulders: 1, knees: 2 },
    ladder: ['slow', 'pause', 'half'], video: 'tall kneeling hip hinge kettlebell at chest technique',
    setup: [
      'Fold your mat double so your knees and shins are well padded.',
      'Kneel with your knees hip-width apart and the tops of your feet flat on the mat.',
      'Hold the kettlebell close to your chest with two hands, elbows pointing down.'
    ],
    steps: [
      'Push your hips back towards your heels and let your chest lean forwards, with a flat back.',
      'Stop while your knees still feel comfortable, well before you sit on your heels.',
      'Squeeze your glutes and bring your hips forwards until you are kneeling tall.',
      'Finish without leaning back.'
    ],
    feel: 'Your glutes, with some work in the backs of your thighs.',
    breathe: 'Breathe in as your hips go back and out as you come up.',
    cues: ['Hips back, back flat', 'Squeeze your glutes to come up', 'Tops of your feet down'],
    mistakes: ['Sitting right down on your heels', 'Rounding your back', 'Leaning back at the top', 'Tucking your toes under'],
    protect: {
      feet: 'The tops of your feet stay flat on the mat. Never tuck your toes.',
      shoulders: 'Let the kettlebell rest against your chest. Your arms only steady it.',
      knees: 'Pad your knees well, and go back only as far as they feel comfortable.'
    },
    easier: 'Use a lighter kettlebell or go back less far.',
    harder: 'Take 3 seconds to go back, then pause there, then do 1.5 reps.'
  },
  {
    id: 'face-down-leg-lift', name: 'Face-down leg lift', group: 'hams', position: 'lying', load: 'ankle', needs: ['mat', 'ankle'], optionalLoad: true,
    sides: 2, reps: [10, 20], areas: { feet: 0, shoulders: 0, knees: 0 },
    ladder: ['slow', 'pause'], video: 'prone straight leg lift ankle weight glutes technique',
    setup: [
      'Lie face down with your forehead on a folded towel.',
      'Rest your arms by your sides.',
      'Put the ankle weight on one leg and rest the tops of both feet on the mat.'
    ],
    steps: [
      'Press the front of your hips into the mat.',
      'Squeeze your glute and lift that leg a little way, keeping it straight.',
      'Pause for a second. Your hips and lower back stay still.',
      'Lower slowly until your foot rests on the mat. Finish your reps, then swap legs.'
    ],
    feel: 'Your glute, and the back of your thigh.',
    breathe: 'Breathe out as you lift and in as you lower.',
    cues: ['Hips stay down', 'Squeeze your glute first', 'Small and slow'],
    mistakes: ['Lifting so high that your lower back arches', 'Rolling onto one hip', 'Bending your knee', 'Letting the leg drop'],
    protect: {
      feet: 'Rest the tops of your feet on the mat. Never tuck your toes.',
      shoulders: 'Keep your arms by your sides, not above your head.',
      knees: 'Put a folded towel just above your kneecaps if the mat feels hard.'
    },
    easier: 'Take the ankle weight off.',
    harder: 'Lower for 3 seconds, then pause at the top, then build up to 20 reps.'
  },

  /* ------------------------------ pull ------------------------------ */
  {
    id: 'one-arm-row', name: 'One-arm row', group: 'pull', position: 'standing', load: 'bell', needs: ['bell'],
    sides: 2, reps: [8, 12], areas: { feet: 2, shoulders: 2, knees: 1 },
    ladder: ['slow', 'pause', 'half'], video: 'one arm kettlebell row hand on thigh technique',
    setup: [
      'Stand with one foot about a shoe-length in front of the other, both feet flat.',
      'Push your hips back and lean forwards with a flat back.',
      'Rest your free hand on your front thigh.',
      'Hold the kettlebell on the side of your back leg with your arm hanging straight.'
    ],
    steps: [
      'Pull your elbow back towards your hip.',
      'Stop when the kettlebell is beside your hip.',
      'Pause for a second with your shoulder down.',
      'Lower slowly until your arm is straight. Finish your reps, then swap sides.'
    ],
    feel: 'The side and middle of your back.',
    breathe: 'Breathe out as you pull and in as you lower.',
    cues: ['Elbow to hip', 'Shoulder away from your ear', 'Chest stays square to the floor'],
    mistakes: ['Shrugging', 'Twisting your body to lift the weight', 'Elbow going out wide or up high', 'Back heel lifting'],
    protect: {
      feet: 'Keep both heels down. If the back heel lifts, bring your feet closer together.',
      shoulders: 'Stop when your elbow is just behind your body. Never pull up towards your ear.',
      knees: 'Keep both knees soft and still.'
    },
    easier: 'Use a lighter kettlebell, or do the two-hand row.',
    harder: 'Lower for 3 seconds, then pause at the top, then do 1.5 reps.'
  },
  {
    id: 'two-hand-row', name: 'Two-hand bent-over row', group: 'pull', position: 'standing', load: 'bell', needs: ['bell'],
    sides: 1, reps: [8, 12], areas: { feet: 2, shoulders: 2, knees: 1 },
    ladder: ['slow', 'pause', 'half'], video: 'two hand kettlebell bent over row technique',
    setup: [
      'Stand with your feet hip-width apart and flat.',
      'Hold one kettlebell with both hands.',
      'Push your hips back and lean forwards with a flat back and soft knees.'
    ],
    steps: [
      'Pull the handle towards your lower stomach.',
      'Keep your elbows close to your sides, moving back towards your hips.',
      'Pause for a second with your shoulders down.',
      'Lower slowly until your arms are straight.'
    ],
    feel: 'The middle and sides of your back.',
    breathe: 'Breathe out as you pull and in as you lower.',
    cues: ['Elbows to hips', 'Long, flat back', 'Shoulders away from your ears'],
    mistakes: ['Shrugging', 'Standing up a little on every rep', 'Pulling towards your chest', 'Rounding your back'],
    protect: {
      feet: 'Keep your weight on your heels and mid-foot as you lean forwards.',
      shoulders: 'Pull low, to your stomach and not your chest, so your shoulders stay down.',
      knees: 'Keep your knees soft and still.'
    },
    easier: 'Use a lighter kettlebell or stand a little taller.',
    harder: 'Lower for 3 seconds, then pause at the top, then move to the one-arm row.'
  },

  {
    id: 'half-kneeling-row', name: 'Half-kneeling one-arm row', group: 'pull', position: 'kneeling', load: 'bell', needs: ['mat', 'bell'],
    sides: 2, reps: [8, 12], areas: { feet: 1, shoulders: 2, knees: 1 },
    ladder: ['slow', 'pause', 'half'], video: 'half kneeling one arm kettlebell row technique',
    setup: [
      'Fold your mat double and kneel on one knee, with the top of that foot flat on the mat.',
      'Put your other foot flat in front, with that knee bent to about 90 degrees.',
      'Lean forwards with a flat back and rest your free hand on your front thigh.',
      'Hold the kettlebell on your kneeling side with your arm hanging straight.'
    ],
    steps: [
      'Pull your elbow back towards your hip.',
      'Stop when your hand is beside your hip.',
      'Pause for a second with your shoulder down.',
      'Lower slowly until your arm is straight. Finish your reps, then swap sides.'
    ],
    feel: 'The side and middle of your back.',
    breathe: 'Breathe out as you pull and in as you lower.',
    cues: ['Elbow to hip', 'Shoulder away from your ear', 'Front heel heavy'],
    mistakes: ['Tucking the toes of your back foot under', 'Shrugging', 'Twisting to lift the weight', 'Rounding your back'],
    protect: {
      feet: 'Keep the top of your back foot flat, never the toes tucked under. Keep your front weight on the heel and mid-foot.',
      shoulders: 'Stop when your elbow is just behind your body. Never pull up towards your ear.',
      knees: 'Pad your back knee well. If kneeling hurts, do the seated band row instead.'
    },
    easier: 'Use a lighter kettlebell.',
    harder: 'Lower for 3 seconds, then pause at the top, then do 1.5 reps.'
  },
  {
    id: 'seated-band-row', name: 'Seated band row', group: 'pull', position: 'sitting', load: 'band', needs: ['mat', 'long-band'],
    sides: 1, reps: [10, 20], areas: { feet: 1, shoulders: 1, knees: 0 },
    ladder: ['slow', 'pause'], video: 'seated resistance band row around feet technique',
    setup: [
      'Check the band for small tears, and keep your shoes on.',
      'Sit tall on the mat with your knees bent, your heels down and your toes up.',
      'Loop the long band round both feet, under your arches. Never put it round the front of your feet.',
      'Hold one end in each hand with your arms straight, and tug gently to check that it cannot slip off.'
    ],
    steps: [
      'Pull your elbows back towards your hips.',
      'Stop when your hands are beside your lower ribs.',
      'Squeeze your shoulder blades together for a second.',
      'Straighten your arms slowly.'
    ],
    feel: 'The middle and sides of your back.',
    breathe: 'Breathe out as you pull and in as you return.',
    cues: ['Sit tall', 'Elbows to hips', 'Shoulders away from your ears'],
    mistakes: ['Leaning back to pull', 'Shrugging', 'Band creeping towards your toes', 'Letting the band pull you forwards fast'],
    protect: {
      feet: 'The band presses only on the arches of your shoes. If that bothers your feet, do the half-kneeling row instead.',
      shoulders: 'Keep your elbows low and close to your sides.',
      knees: 'Keep your knees comfortably bent.'
    },
    easier: 'Hold the band nearer its ends so it is looser.',
    harder: 'Take 3 seconds to return, then pause for 2 seconds with your elbows back, then hold the band a little shorter.'
  },
  {
    id: 'one-arm-band-row', name: 'One-arm seated band row', group: 'pull', position: 'sitting', load: 'band', needs: ['mat', 'long-band'],
    sides: 2, reps: [10, 20], areas: { feet: 1, shoulders: 1, knees: 0 },
    ladder: ['slow', 'pause'], video: 'seated one arm resistance band row around feet technique',
    setup: [
      'Check the band for small tears, and keep your shoes on.',
      'Sit tall on the mat with your knees bent, your heels down and your toes up.',
      'Loop the long band round both feet, under your arches. Never put it round the front of your feet.',
      'Hold both ends in one hand with that arm straight, and rest your other hand on your thigh. Tug gently to check that the band cannot slip off.'
    ],
    steps: [
      'Pull your elbow back towards your hip, without letting your chest turn.',
      'Stop when your hand is beside your lower ribs.',
      'Squeeze your shoulder blade back and down for a second.',
      'Straighten your arm slowly. Finish your reps, then swap arms.'
    ],
    feel: 'The side and middle of your back. Your waist works to stop you turning.',
    breathe: 'Breathe out as you pull and in as you return.',
    cues: ['Elbow to hip', 'Chest faces forwards', 'Shoulder away from your ear'],
    mistakes: ['Turning your body to pull', 'Leaning back', 'Shrugging', 'Band creeping towards your toes'],
    protect: {
      feet: 'The band presses only on the arches of your shoes. If that bothers your feet, do the half-kneeling row instead.',
      shoulders: 'Keep your elbow low and close to your side.',
      knees: 'Keep your knees comfortably bent.'
    },
    easier: 'Hold the band nearer its ends so it is looser.',
    harder: 'Take 3 seconds to return, then pause for 2 seconds with your elbow back, then hold the band a little shorter.'
  },

  /* ------------------------------ push ------------------------------ */
  {
    id: 'floor-press', name: 'One-arm floor press', group: 'push', position: 'lying', load: 'bell', needs: ['mat', 'bell'],
    sides: 2, reps: [8, 12], areas: { feet: 0, shoulders: 3, knees: 0 }, press: true,
    ladder: ['slow', 'pause', 'half'], video: 'one arm kettlebell floor press technique',
    setup: [
      'Lie on your side, hold the kettlebell with both hands, then roll on to your back with it on your chest.',
      'Bend your knees and rest your feet flat.',
      'Hold the handle in one hand with a straight wrist. The kettlebell rests on the back of your forearm.',
      'Put your upper arm on the mat, about 45 degrees out from your body.'
    ],
    steps: [
      'Press straight up until your arm is straight above your shoulder.',
      'Keep your shoulder blade resting on the mat.',
      'Lower slowly until your upper arm touches the mat.',
      'Finish your reps. Bring the kettlebell down with both hands, roll to your side, and swap arms.'
    ],
    feel: 'Your chest and the back of your upper arm.',
    breathe: 'Breathe out as you press and in as you lower.',
    cues: ['Elbow about 45 degrees from your body', 'Wrist straight', 'Shoulder away from your ear'],
    mistakes: ['Elbow straight out to the side', 'Reaching your shoulder up at the top', 'Bouncing your elbow off the floor', 'Wrist bending back'],
    protect: {
      feet: 'Your feet only rest on the mat.',
      shoulders: 'The floor stops your elbow going too low. Leave at least 48 hours between pressing days.',
      knees: 'Keep your knees bent and relaxed.'
    },
    easier: 'Use a lighter kettlebell or a 1.5 kg dumbbell.',
    harder: 'Lower for 3 seconds, then pause with your upper arm on the mat, then do 1.5 reps.'
  },
  {
    id: 'knee-push-up', name: 'Push-up from the knees', group: 'push', position: 'kneeling', load: 'body', needs: ['mat'],
    sides: 1, reps: [6, 12], areas: { feet: 0, shoulders: 3, knees: 1 }, press: true,
    ladder: ['slow', 'pause', 'half'], video: 'knee push up technique elbows 45 degrees',
    setup: [
      'Kneel on a folded mat with the tops of your feet down.',
      'Put your hands flat on the floor, a little wider than your shoulders.',
      'Walk your knees back until your knees, hips and shoulders make one straight line.'
    ],
    steps: [
      'Lower your chest towards the mat, with your elbows about 45 degrees from your body.',
      'Stop a few centimetres above the mat, or sooner if that feels better.',
      'Push the floor away until your arms are straight.',
      'Keep the straight line from knees to shoulders the whole time.'
    ],
    feel: 'Your chest, the front of your shoulders and the backs of your arms.',
    breathe: 'Breathe in as you lower and out as you push up.',
    cues: ['One straight line, knees to shoulders', 'Elbows about 45 degrees', 'Tops of your feet down'],
    mistakes: ['Hips sagging or sticking up', 'Elbows out wide', 'Tucking your toes under', 'Shoulders creeping up to your ears'],
    protect: {
      feet: 'The tops of your feet stay on the mat. Never go up on your toes.',
      shoulders: 'Go only as low as your shoulders feel comfortable. Leave at least 48 hours between pressing days.',
      knees: 'Fold the mat double, and rest on the soft part just above your kneecaps.'
    },
    easier: 'Go only half-way down.',
    harder: 'Lower for 3 seconds, then pause at the bottom, then do 1.5 reps. Always stay on your knees.'
  },

  {
    id: 'two-hand-floor-press', name: 'Two-hand floor press', group: 'push', position: 'lying', load: 'bell', needs: ['mat', 'bell'],
    sides: 1, reps: [8, 15], areas: { feet: 0, shoulders: 3, knees: 0 }, press: true,
    ladder: ['slow', 'pause', 'half'], video: 'two hand kettlebell floor press holding the horns',
    setup: [
      'Lie on your side, hug the kettlebell with both hands, then roll on to your back with it on your chest.',
      'Bend your knees and rest your feet flat.',
      'Hold the sides of the handle, with the ball resting on your chest.',
      'Point your elbows about 45 degrees out from your body.'
    ],
    steps: [
      'Press straight up until your arms are straight above your shoulders.',
      'Keep your shoulder blades resting on the mat.',
      'Lower slowly until the ball touches your chest.',
      'To finish, hug the kettlebell to your chest and roll on to your side before you let go.'
    ],
    feel: 'Your chest and the backs of your upper arms.',
    breathe: 'Breathe out as you press and in as you lower.',
    cues: ['Elbows about 45 degrees from your body', 'Grip the handle firmly', 'Shoulders away from your ears'],
    mistakes: ['Elbows straight out to the sides', 'Letting the kettlebell drift over your face', 'Bouncing it off your chest', 'Reaching your shoulders up at the top'],
    protect: {
      feet: 'Your feet only rest on the mat.',
      shoulders: 'Both arms share the weight, so each shoulder does less. It still counts as pressing, so leave at least 48 hours between pressing days.',
      knees: 'Keep your knees bent and relaxed.'
    },
    easier: 'Use a lighter kettlebell.',
    harder: 'Lower for 3 seconds, then pause just above your chest, then do 1.5 reps, then try the one-arm version.'
  },
  {
    id: 'band-floor-press', name: 'Lying band press', group: 'push', position: 'lying', load: 'band', needs: ['mat', 'long-band'],
    sides: 1, reps: [10, 20], areas: { feet: 0, shoulders: 3, knees: 0 }, press: true,
    ladder: ['slow', 'pause'], video: 'lying resistance band chest press band under back',
    setup: [
      'Check the band for small tears, then lay it across the mat.',
      'Lie on it so that it sits flat under your shoulder blades. Bend your knees and rest your feet flat.',
      'Hold one end in each hand.',
      'Rest your upper arms on the mat, about 45 degrees out from your body, with your hands above your elbows.'
    ],
    steps: [
      'Press both hands straight up until your arms are straight above your shoulders.',
      'Keep your shoulder blades resting on the mat.',
      'Lower slowly until your upper arms touch the mat.'
    ],
    feel: 'Your chest and the backs of your upper arms.',
    breathe: 'Breathe out as you press and in as you lower.',
    cues: ['Elbows about 45 degrees from your body', 'Wrists straight', 'Slow on the way down'],
    mistakes: ['Band sliding up towards your neck', 'Elbows straight out to the sides', 'Reaching your shoulders up at the top', 'Letting the band pull your arms down fast'],
    protect: {
      feet: 'Your feet only rest on the mat.',
      shoulders: 'The floor stops your elbows going too low. Leave at least 48 hours between pressing days.',
      knees: 'Keep your knees bent and relaxed.'
    },
    easier: 'Hold the band nearer its ends so it is looser.',
    harder: 'Lower for 3 seconds, then pause with your upper arms on the mat, then hold the band a little shorter.'
  },
  {
    id: 'seated-band-press', name: 'Seated band press', group: 'push', position: 'sitting', load: 'band', needs: ['mat', 'long-band'], press: true,
    sides: 1, reps: [10, 20], areas: { feet: 0, shoulders: 3, knees: 0 },
    ladder: ['slow', 'pause'], video: 'seated resistance band chest press band around back technique',
    setup: [
      'Check the band for small tears, then sit tall on the mat with your legs in front of you and your knees a little bent.',
      'Pass the long band round your back so that it sits flat across your shoulder blades and under your arms.',
      'Hold one end in each hand beside your chest.',
      'Point your elbows down and out, about 45 degrees from your body.'
    ],
    steps: [
      'Press both hands forwards until your arms are straight, with your hands a little below shoulder height.',
      'Keep your chest tall and your shoulders away from your ears.',
      'Bring your hands back slowly until they are beside your chest.'
    ],
    feel: 'Your chest and the backs of your upper arms.',
    breathe: 'Breathe out as you press and in as you return.',
    cues: ['Elbows about 45 degrees from your body', 'Hands below your shoulders', 'Sit tall'],
    mistakes: ['Pressing upwards', 'Shrugging', 'Elbows straight out to the sides', 'Letting the band pull your arms back fast'],
    protect: {
      feet: 'No weight goes through your feet.',
      shoulders: 'Stop when your elbows are just behind your body. Leave at least 48 hours between pressing days.',
      knees: 'Keep your knees a little bent and relaxed.'
    },
    easier: 'Hold the band nearer its ends so it is looser. If sitting tall is hard, sit on a folded towel.',
    harder: 'Take 3 seconds to return, then pause with your hands by your chest, then hold the band a little shorter.'
  },

  /* ------------------------------ core ------------------------------ */
  {
    id: 'dead-bug', name: 'Dead bug', group: 'core', position: 'lying', load: 'body', needs: ['mat'],
    sides: 2, reps: [6, 12], areas: { feet: 0, shoulders: 0, knees: 0 },
    ladder: ['slow', 'pause'], video: 'dead bug legs only arms to ceiling',
    setup: [
      'Lie on your back with your arms straight, pointing at the ceiling.',
      'Lift your legs so your hips and knees are bent to 90 degrees.',
      'Press your lower back gently into the mat.'
    ],
    steps: [
      'Keep your arms still, pointing at the ceiling.',
      'Slowly straighten one leg until your heel hovers above the mat.',
      'Stop sooner if your lower back starts to lift.',
      'Bring the leg back, then do the other side.'
    ],
    feel: 'Deep in the front of your stomach.',
    breathe: 'Breathe out slowly as the leg goes out and in as it comes back.',
    cues: ['Lower back stays down', 'Arms stay still', 'As slow as you can'],
    mistakes: ['Lower back arching off the mat', 'Arms drifting behind your head', 'Rushing', 'Holding your breath'],
    protect: {
      feet: 'No weight goes through your feet.',
      shoulders: 'Your arms only point at the ceiling. Never reach them behind your head.',
      knees: 'Move the leg smoothly and stop short of straight if that feels better.'
    },
    easier: 'Keep the knee bent and just tap your heel down.',
    harder: 'Take 3 seconds to straighten the leg, then hold it out for 2 seconds.'
  },
  {
    id: 'knee-plank', name: 'Forearm plank from the knees', group: 'core', position: 'kneeling', load: 'body', needs: ['mat'],
    sides: 1, hold: [15, 45], areas: { feet: 0, shoulders: 2, knees: 1 },
    ladder: ['longer'], video: 'forearm plank from knees technique',
    setup: [
      'Lie on your front, propped on your forearms, with your elbows under your shoulders.',
      'Rest your knees on a folded mat with the tops of your feet down.'
    ],
    steps: [
      'Tighten your stomach and glutes.',
      'Lift your hips until your shoulders, hips and knees make one straight line.',
      'Hold still and keep breathing.',
      'Lower your hips gently to finish.'
    ],
    feel: 'All around your middle, with some work in your shoulders.',
    breathe: 'Slow, steady breaths. Never hold your breath.',
    cues: ['Elbows under your shoulders', 'One straight line, knees to shoulders', 'Push the floor away'],
    mistakes: ['Hips sagging', 'Hips too high', 'Tucking your toes under', 'Shoulders creeping up to your ears'],
    protect: {
      feet: 'The tops of your feet stay on the mat. Never go up on your toes.',
      shoulders: 'Keep your elbows under your shoulders, not out in front.',
      knees: 'Fold the mat double, and rest on the soft part just above your kneecaps.'
    },
    easier: 'Hold for 10 seconds, rest, and repeat.',
    harder: 'Hold for longer. Then, without moving, try to pull your elbows towards your knees.'
  },
  {
    id: 'side-plank-lift', name: 'Side plank from the knees', group: 'core', position: 'lying', load: 'body', needs: ['mat'],
    sides: 2, reps: [6, 12], areas: { feet: 0, shoulders: 2, knees: 1 },
    ladder: ['slow', 'pause'], video: 'side plank from knees hip lift technique',
    setup: [
      'Lie on your side with your knees bent and your feet behind you.',
      'Prop yourself up on your forearm, with your elbow right under your shoulder.',
      'Rest your top hand on your hip.'
    ],
    steps: [
      'Push your forearm into the mat so your shoulder moves away from your ear.',
      'Lift your hips until your shoulders, hips and knees make one straight line.',
      'Pause for a second.',
      'Lower slowly until your hip just touches the mat. Finish your reps, then swap sides.'
    ],
    feel: 'The side of your waist nearest the mat, with some work in your shoulder and hip.',
    breathe: 'Breathe out as you lift and in as you lower.',
    cues: ['Elbow under your shoulder', 'One straight line, shoulders to knees', 'Push the floor away'],
    mistakes: ['Sinking down into your shoulder', 'Hips drifting backwards', 'Rolling forwards', 'Holding your breath'],
    protect: {
      feet: 'Your feet only rest on the mat.',
      shoulders: 'This puts weight through one shoulder. If it bothers you, stop and do lying knee drops instead.',
      knees: 'Fold the mat double under your lower knee.'
    },
    easier: 'Lift only a little way, or do lying knee drops.',
    harder: 'Lower for 3 seconds, then pause for 2 seconds at the top.'
  },
  {
    id: 'knee-drops', name: 'Lying knee drops', group: 'core', position: 'lying', load: 'body', needs: ['mat'],
    sides: 2, reps: [6, 12], areas: { feet: 0, shoulders: 0, knees: 0 },
    ladder: ['slow', 'pause'], video: 'lying bent knee side to side drops obliques technique',
    setup: [
      'Lie on your back with your arms out low to the sides, palms down.',
      'Lift your legs so your hips and knees are bent to 90 degrees.',
      'Keep your knees together and press your lower back gently into the mat.'
    ],
    steps: [
      'Let both knees go slowly over to one side.',
      'Stop before your other shoulder starts to lift, even if that is only a little way.',
      'Use your waist to bring your knees back to the middle.',
      'Then do the other side.'
    ],
    feel: 'Both sides of your waist.',
    breathe: 'Breathe in as your knees go over and out as you bring them back.',
    cues: ['Both shoulders stay down', 'Knees together', 'Slow both ways'],
    mistakes: ['Going so far that a shoulder lifts', 'Letting your knees fall', 'Pushing with your hands', 'Holding your breath'],
    protect: {
      feet: 'No weight goes through your feet.',
      shoulders: 'Keep your arms low, well below shoulder height.',
      knees: 'Keep your knees comfortably bent. A folded towel between them can help.'
    },
    easier: 'Rest your feet on the mat and roll your knees from there.',
    harder: 'Take 3 seconds to go over, then hold for 2 seconds at the side.'
  },

  /* ------------------------- shoulder health ------------------------- */
  {
    id: 'band-pull-apart', name: 'Band pull-apart', group: 'shoulder', position: 'standing', load: 'band', needs: ['long-band'], kneeling: 'band-pull-apart-kneeling', sitting: 'band-pull-apart-sitting',
    sides: 1, reps: [12, 20], areas: { feet: 2, shoulders: 1, knees: 0 },
    ladder: ['pause', 'slow'], video: 'band pull apart technique shoulders down',
    setup: [
      'Stand tall with your feet hip-width apart and flat. You can also kneel with the tops of your feet down, or sit on the mat.',
      'Hold the long band in both hands, just below shoulder height. It should feel light.',
      'Keep your arms nearly straight.'
    ],
    steps: [
      'Pull your hands apart and back until the band touches your chest.',
      'Gently squeeze your shoulder blades together and down.',
      'Pause for a second.',
      'Let your hands come back slowly.'
    ],
    feel: 'Between your shoulder blades and the backs of your shoulders.',
    breathe: 'Breathe out as you pull and in as you return.',
    cues: ['Hands below shoulder height', 'Shoulders away from your ears', 'Slow on the way back'],
    mistakes: ['Shrugging', 'Hands rising above your shoulders', 'Arching your back', 'Using a band that is too strong'],
    protect: {
      feet: 'Stand with your weight on your heels and mid-foot, or kneel or sit instead.',
      shoulders: 'Keep it light and smooth. Your hands never go above your shoulders.',
      knees: 'Keep your knees soft. If you kneel, fold the mat double.'
    },
    easier: 'Hold the band with your hands further apart.',
    harder: 'Hold the band with your hands closer together, or pause for 2 seconds with it on your chest.'
  },
  {
    id: 'band-external-rotation', name: 'Band external rotation', group: 'shoulder', position: 'standing', load: 'band', needs: ['band'], kneeling: 'band-external-rotation-kneeling', sitting: 'band-external-rotation-sitting',
    sides: 1, reps: [12, 20], areas: { feet: 2, shoulders: 1, knees: 0 },
    ladder: ['pause', 'slow'], video: 'band external rotation both arms elbows at sides',
    setup: [
      'Stand tall with your feet flat. You can also kneel with the tops of your feet down, or sit on the mat.',
      'Hold the long band or the lighter mini band in both hands, palms up.',
      'Bend your elbows to 90 degrees and tuck them against your sides. You do not need an anchor.'
    ],
    steps: [
      'Keep your elbows touching your sides.',
      'Turn your forearms outwards, like opening a double door.',
      'Pause for a second with your shoulders down.',
      'Come back slowly.'
    ],
    feel: 'The backs of your shoulders.',
    breathe: 'Breathe out as you open and in as you return.',
    cues: ['Elbows stay on your sides', 'Wrists straight', 'Shoulders away from your ears'],
    mistakes: ['Elbows drifting away from your body', 'Bending your wrists back', 'Shrugging', 'Using a band that is too strong'],
    protect: {
      feet: 'Stand with your weight on your heels and mid-foot, or kneel or sit instead.',
      shoulders: 'Turn out only as far as feels easy. This should never feel like a strain.',
      knees: 'Keep your knees soft. If you kneel, fold the mat double.'
    },
    easier: 'Hold the band with your hands further apart.',
    harder: 'Pause for 2 seconds at the widest point, then hold the band with your hands closer together.'
  },
  {
    id: 'side-lying-external-rotation', name: 'Side-lying external rotation', group: 'shoulder', position: 'lying', load: 'dumbbell', needs: ['mat', 'dumbbell'],
    sides: 2, reps: [12, 20], areas: { feet: 0, shoulders: 1, knees: 0 },
    ladder: ['pause'], video: 'side lying external rotation light dumbbell towel under elbow',
    setup: [
      'Lie on your side with your head on a folded towel, your knees bent and your lower hand under your cheek.',
      'Put a small rolled towel between your top elbow and your side.',
      'Hold the 1.5 kg dumbbell in your top hand.',
      'Bend that elbow to 90 degrees, with your forearm pointing down towards the mat in front of you.'
    ],
    steps: [
      'Keep your elbow on the towel.',
      'Turn your forearm up, as far as feels comfortable.',
      'Pause for a second.',
      'Lower for 3 seconds. Finish your reps, then roll over and swap arms.'
    ],
    feel: 'The back of your top shoulder.',
    breathe: 'Breathe out as you lift and in as you lower.',
    cues: ['Elbow stays on the towel', 'Slow and smooth', 'Wrist straight'],
    mistakes: ['Rolling your body backwards', 'Elbow lifting off the towel', 'Jerking the weight up', 'Bending your wrist'],
    protect: {
      feet: 'No weight goes through your feet.',
      shoulders: 'It should feel light. If lying on one side bothers that shoulder, use the band version instead.',
      knees: 'Rest your knees on top of each other, comfortably bent.'
    },
    easier: 'Do it with no weight.',
    harder: 'Pause for 2 seconds at the top, then build up to 20 reps.'
  },
  {
    id: 'band-face-pull', name: 'Long-band face pull', group: 'shoulder', position: 'standing', load: 'band', needs: ['long-band', 'anchor'],
    sides: 1, reps: [12, 20], areas: { feet: 2, shoulders: 2, knees: 0 },
    ladder: ['pause', 'slow'], video: 'resistance band face pull elbows shoulder height',
    setup: [
      'Use only a solid anchor at chest height, such as a door anchor in a locked door that opens away from you. Never use the railing.',
      'Check the band for small tears, then tug it hard to test the anchor before you start.',
      'Hold the band in both hands and step back until it is just tight.',
      'Stand with both feet flat, one slightly ahead of the other.'
    ],
    steps: [
      'Pull your hands towards your collarbones, letting your elbows go out and back.',
      'Keep your elbows level with your shoulders or a little lower.',
      'Pause for a second with your shoulder blades squeezed.',
      'Straighten your arms slowly.'
    ],
    feel: 'Between your shoulder blades and the backs of your shoulders.',
    breathe: 'Breathe out as you pull and in as you return.',
    cues: ['Elbows no higher than your shoulders', 'Shoulders away from your ears', 'Slow on the way back'],
    mistakes: ['Elbows riding up', 'Shrugging', 'Leaning back to pull', 'Using an anchor you have not tested'],
    protect: {
      feet: 'Keep both heels down and your weight on your heels and mid-foot.',
      shoulders: 'If your elbows want to rise, use less tension.',
      knees: 'Keep your knees soft.'
    },
    easier: 'Step closer to the anchor so the band is looser.',
    harder: 'Pause for 2 seconds, then step a little further back.'
  },
  {
    id: 'face-down-squeeze', name: 'Face-down shoulder-blade squeeze', group: 'shoulder', position: 'lying', load: 'body', needs: ['mat'],
    sides: 1, reps: [8, 15], areas: { feet: 0, shoulders: 1, knees: 0 },
    ladder: ['pause'], video: 'prone cobra exercise arms by sides shoulder blades',
    setup: [
      'Lie face down with your forehead on a folded towel.',
      'Rest your arms by your sides with your palms down.',
      'Rest the tops of your feet on the mat.'
    ],
    steps: [
      'Draw your shoulder blades back and down, towards your back pockets.',
      'Lift your hands and chest a little way off the mat. Keep your eyes on the floor.',
      'Hold for 2 seconds.',
      'Lower slowly.'
    ],
    feel: 'Between and just below your shoulder blades.',
    breathe: 'Breathe out as you lift and in as you lower.',
    cues: ['Shoulder blades back and down', 'Long neck, eyes on the floor', 'Small lift'],
    mistakes: ['Shrugging towards your ears', 'Lifting your chin', 'Arching hard from your lower back', 'Moving your arms away from your sides'],
    protect: {
      feet: 'Rest the tops of your feet on the mat. Never tuck your toes.',
      shoulders: 'Keep your arms by your sides the whole time.',
      knees: 'Put a folded towel just above your kneecaps if the mat feels hard.'
    },
    easier: 'Keep your chest down and lift only your hands.',
    harder: 'Hold for up to 5 seconds each time.'
  },
  {
    id: 'side-lying-reverse-fly', name: 'Side-lying reverse fly', group: 'shoulder', position: 'lying', load: 'dumbbell', needs: ['mat', 'dumbbell'], optionalLoad: true,
    sides: 2, reps: [10, 20], areas: { feet: 0, shoulders: 1, knees: 0 },
    ladder: ['slow', 'pause'], video: 'side lying reverse fly light dumbbell technique',
    setup: [
      'Lie on your side with your head on a folded towel, your knees bent and your lower hand under your cheek.',
      'Start with an empty hand. Once that is easy, hold the light dumbbell in your top hand.',
      'Reach your top arm out in front of your chest, a little below shoulder height, with your elbow soft.'
    ],
    steps: [
      'Draw your shoulder blade back, then lift your arm in a wide arc.',
      'Stop when your hand points at the ceiling.',
      'Pause for a second.',
      'Lower slowly. Finish your reps, then roll over and swap arms.'
    ],
    feel: 'The back of your top shoulder, and between your shoulder blades.',
    breathe: 'Breathe out as you lift and in as you lower.',
    cues: ['Shoulder away from your ear', 'Elbow soft and still', 'Stop at the ceiling'],
    mistakes: ['Rolling your body backwards', 'Letting the arm drift up towards your head', 'Shrugging', 'Lifting fast'],
    protect: {
      feet: 'No weight goes through your feet.',
      shoulders: 'It should feel light. If lying on one side bothers that shoulder, do the band pull-apart instead.',
      knees: 'Rest your knees on top of each other, comfortably bent.'
    },
    easier: 'Do it with an empty hand.',
    harder: 'Lower for 3 seconds, then pause for 2 seconds at the top, then hold the light dumbbell.'
  }
];

export const byId = Object.fromEntries(LIBRARY.map(x => [x.id, x]));
export const videoSearch = x => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(x.video);
