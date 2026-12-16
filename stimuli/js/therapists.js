/* Tendwell therapy stimuli: content and configuration.
   Everything that differs between therapists lives in THERAPISTS; everything that must stay
   constant across conditions (price, session length, insurance, slots, DH copy) lives in SHARED.
   Keep the two therapist entries parallel: same fields, same number of items, similar length. */
window.TENDWELL = {
  brand: { name: 'Tendwell', company: 'Tendwell Health, Inc.' },

  SHARED: {
    credentials: 'MA, LCPC',
    credentialLong: 'Licensed Clinical Professional Counselor',
    experience: '7 years of experience',
    sessionMinutes: 60,
    price: 100,
    state: 'Illinois',
    timeZoneLabel: 'All times shown in Central time (CT)',
    specialties: ['Anxiety', 'Depression', 'Stress', 'Life transitions', 'Relationship issues',
                  'Self-esteem', 'Work & career', 'Grief and loss'],
    serves: ['Adults (18–64)', 'Older adults (65+)', 'Individual therapy'],
    insurance: ['Aetna', 'Blue Cross Blue Shield', 'Cigna', 'Optum', 'UnitedHealthcare'],
    // Available times shown in the booking panel, for the next N days starting tomorrow.
    slots: [['10:00 AM', '1:00 PM', '6:00 PM'], ['9:00 AM', '5:30 PM'], ['11:00 AM', '2:30 PM', '7:00 PM']],
    dhQuestions: ['What would our first session look like?',
                  'How do you usually help people with anxiety?',
                  'How would I know if we are a good fit?']
  },

  /* Digital Human service (DH=1). The service authenticates via its api_key URL parameter.
     The key is never stored here: it comes from this page's ?APIkey= parameter (set by Qualtrics).
     FORWARD lists parameters copied unchanged from this page's URL to the DH URL.
     The ~3-minute limit is enforced by the DH service; sessionSeconds only sets when the page shows its closing panel (no visible countdown). */
  DH: {
    base: 'https://dh-embed-fswov.ondigitalocean.app/embed',
    forward: ['meta_participant_id', 'conversational_context'],
    sessionSeconds: 180
  },

  THERAPISTS: {
    ethan: {
      first: 'Ethan',
      name: 'Ethan Mercer',
      pronouns: 'he/him',
      photo: 'images/ethan_photo.jpg',
      license: '180.014327',
      dhPersona: 'p5ed9736c29e',   // male persona (previously the "dating" persona)
      about: [
        'Hi, I’m Ethan. I work with adults navigating anxiety, stress, low mood, and big life changes, the moments when what used to work just isn’t working anymore. In our sessions, we’ll slow things down, get curious about the patterns that keep you stuck, and build practical skills you can use between appointments. I draw mostly on Cognitive Behavioral Therapy (CBT) and Acceptance and Commitment Therapy (ACT), and I keep our work warm, honest, and collaborative.',
        'I earned my master’s in clinical mental health counseling at Loyola University Chicago and spent several years at a community counseling center before starting my private practice. Our first session is simply a chance to talk about what brings you in and what you’d like to be different.'
      ]
    },
    olivia: {
      first: 'Olivia',
      name: 'Olivia Harper',
      pronouns: 'she/her',
      photo: 'images/olivia_photo.jpg',
      license: '180.014892',
      dhPersona: 'pd5e1cc8c460',   // female persona (previously the "dating" persona)
      about: [
        'Hi, I’m Olivia. I work with adults navigating anxiety, stress, low mood, and big life changes, the times when the usual ways of coping stop being enough. In our sessions, we’ll take things at your pace, notice the patterns that keep you stuck, and build practical skills you can carry into daily life. I draw mostly on Cognitive Behavioral Therapy (CBT) and Acceptance and Commitment Therapy (ACT), and I keep our work warm, honest, and collaborative.',
        'I earned my master’s in clinical mental health counseling at DePaul University and spent several years at a community counseling center before starting my private practice. Our first session is simply a chance to talk about what brings you in and what you’d like to change.'
      ]
    }
  }
};
