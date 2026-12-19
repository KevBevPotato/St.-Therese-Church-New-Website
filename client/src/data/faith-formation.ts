import faithFormationData from './faith-formation.json';
import { visibleContent } from './visible-content';
import type { PotluckSignup } from './potlucks';

// 2026-2027 Wednesday Night Catechists & Wednesday Family Faith Formation Programs

export interface Catechist {
    id?: string;                       // ✅ you already have this on objects
    name: string;
    photo?: string;
    photoPosition?: string;
    role?: string;
    email?: string;                    // ✅ for landing-page contact display
    phone?: string;                    // optional, helpful for parish office
    safeEnvironmentPdf?: string;       // ✅ for "Safe Environment Verified" link
    bio?: string;                      // optional, for future bio expansion
}

export interface Resource {
    title: string;
    description: string;
    publisher?: string;
    link?: string;
}

export interface FaithFormationResourceLink {
    title: string;
    url?: string;
    file?: string;
}

export interface FaithFormationFaq {
    question: string;
    answer?: string;
    resources?: FaithFormationResourceLink[];
}

export interface FaithFormationEvent {
    title: string;
    date?: string;
    description?: string;
    resources?: FaithFormationResourceLink[];
}

export interface FaithFormationDocument {
    title: string;
    description?: string;
    file: string;
}

export interface FormationDocument {
    title: string;
    file: string;
}

export interface FormationSubsection {
    title: string;
    documents?: FormationDocument[];
}

export interface FormationSection {
    title: string;
    documents?: FormationDocument[];
    subSections?: FormationSubsection[];
}

export type FaithGroup = 'elementary' | 'middle-school' | 'high-school' | 'adult';

export interface FaithCategory {
    id: string;
    title: string;
    subtitle?: string;
    programName?: string;
    ageRange: string;
    group: FaithGroup;
    shortDescription: string;
    longDescription: string;
    meetingTime: string;
    location: string;
    catechists: Catechist[];
    photos: string[];
    resources: Resource[];
    aboutText: string;
    formationSections?: FormationSection[];
}

interface FaithFormationButtonSettings {
    showRegistrationButton?: boolean;
    registrationLabel?: string;
    registrationUrl?: string;
    registrationFlyer?: string;
    showSignupButton?: boolean;
    signupFlyer?: string;
    showClassroomMapButton?: boolean;
    classroomMapFlyer?: string;
}

export const MEETING_TIME = 'Wednesdays 6:15 PM - 7:30 PM';
const visibleFaithFormation = visibleContent(faithFormationData);
export const faithFormationSettings = visibleFaithFormation.settings as
    typeof visibleFaithFormation.settings & FaithFormationButtonSettings;

export const faithCategories: FaithCategory[] =
    visibleFaithFormation.categories as FaithCategory[];

export const faithPotlucks: PotluckSignup[] =
    visibleFaithFormation.potlucks as PotluckSignup[];

export const faithFormationFaqs: FaithFormationFaq[] =
    visibleFaithFormation.faqs as FaithFormationFaq[];

export const faithFormationEvents: FaithFormationEvent[] =
    visibleFaithFormation.eventsAndFundraisers as FaithFormationEvent[];

export const faithFormationDocuments: FaithFormationDocument[] =
    (visibleFaithFormation.documents ?? []) as FaithFormationDocument[];

export const substituteTeachers: Catechist[] = [
    {
        id: 'rita-dupres',
        name: 'Rita Dupres',
        role: 'Substitute Teacher',
        photo: '/catechists/rita-dupres.jpg',
        safeEnvironmentPdf: '/safe-env/rita-dupres.pdf',
    },
];

export function getFaithCategoryById(id: string): FaithCategory | undefined {
    return faithCategories.find((cat) => cat.id === id);
}

export const faithCategoriesByGroup = {
    elementary: faithCategories.filter((c) => c.group === 'elementary'),
    middleSchool: faithCategories.filter((c) => c.group === 'middle-school'),
    highSchool: faithCategories.filter((c) => c.group === 'high-school'),
    adult: faithCategories.filter((c) => c.group === 'adult'),
};
