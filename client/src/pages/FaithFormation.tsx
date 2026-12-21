import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import Header from "../components/Header";
import Footer from "../components/Footer";
import {
  staticEvents,
  generateRecurringEventsForMonth,
  getLatestRecurringScheduleEndDate,
} from "../components/eventfolders/events";
import { EventCard } from "../components/event-components";
import { Button } from "../components/ui/button";
import MinimalAccordion from "../components/MinimalAccordion";
import CmsMarkdown from "../components/CmsMarkdown";
import { submitForm } from "@/lib/submit-form";
import { useSubmissionReview } from "@/hooks/use-submission-review";
import { BookOpen, X, FileText, ArrowRight } from "lucide-react";
import {
  faithCategories,
  faithPotlucks,
  faithFormationEvents,
  faithFormationFaqs,
  faithFormationDocuments,
  faithFormationSettings,
  type FaithFormationResourceLink,
} from "../data/faith-formation";
import { getActivePotlucks } from "../data/potlucks";

const FAITH_FORMATION_DONATION_URL =
  "https://secure.myvanco.com/L-ZAYT/campaign/C-10ACK";

function FaithFormationResourceLinks({
  resources,
}: {
  resources?: FaithFormationResourceLink[];
}) {
  const visibleResources = resources?.filter(
    resource => resource.url || resource.file
  );
  if (!visibleResources?.length) return null;

  return (
    <ul className="mt-4 flex flex-wrap gap-3">
      {visibleResources.map((resource, index) => (
        <li key={`${resource.title}-${index}`} className="flex flex-wrap gap-3">
          {resource.url && (
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-semibold text-primary underline underline-offset-4 hover:text-accent"
            >
              {resource.title} <ArrowRight size={14} aria-hidden="true" />
            </a>
          )}
          {resource.file && (
            <a
              href={resource.file}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-semibold text-primary underline underline-offset-4 hover:text-accent"
            >
              <FileText size={16} aria-hidden="true" />
              {resource.title}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

/**
 * Wednesday Family Faith Formation Landing Page
 */

type FormSacraments = {
  baptism: boolean;
  reconciliation: boolean;
  eucharist: boolean;
  confirmation: boolean;
};

interface ChildData {
  firstName: string;
  lastName: string;
  grade: string;
  dateOfBirth: string;
  school: string;
  emergencyContactGuardianFirstName: string;
  sacraments: FormSacraments;
}

interface ParentData {
  firstName: string;
  lastName: string;
  relationship: string;
  otherRelationship: string;
  cell: string;
  religion: string;
  email: string;
}

interface FormData {
  numberOfChildren: number;
  children: ChildData[];
  sameEmergencyContact: boolean;
  parent1: ParentData;
  parent2: ParentData;
  hasSecondParent: boolean;
  parent2DifferentAddress: boolean;
  streetAddress: string;
  city: string;
  zipCode: string;
  isMember: string;
  parent2StreetAddress: string;
  parent2City: string;
  parent2ZipCode: string;
}

const createDefaultChildData = (): ChildData => ({
  firstName: "",
  lastName: "",
  grade: "",
  dateOfBirth: "",
  school: "",
  emergencyContactGuardianFirstName: "",
  sacraments: {
    baptism: false,
    reconciliation: false,
    eucharist: false,
    confirmation: false,
  },
});

const createDefaultParentData = (): ParentData => ({
  firstName: "",
  lastName: "",
  relationship: "",
  otherRelationship: "",
  cell: "",
  religion: "",
  email: "",
});

const createDefaultFormData = (): FormData => ({
  numberOfChildren: 1,
  children: [createDefaultChildData()],
  sameEmergencyContact: false,
  parent1: createDefaultParentData(),
  parent2: createDefaultParentData(),
  hasSecondParent: false,
  parent2DifferentAddress: false,
  streetAddress: "",
  city: "",
  zipCode: "",
  isMember: "",
  parent2StreetAddress: "",
  parent2City: "",
  parent2ZipCode: "",
});

export default function FaithFormation() {
  const [, navigate] = useLocation();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationSuccessTuition, setRegistrationSuccessTuition] = useState<
    number | null
  >(null);
  const { reviewSubmission, reviewDialog } = useSubmissionReview();
  const [formData, setFormData] = useState<FormData>(createDefaultFormData);

  useEffect(() => {
    if (window.location.hash === "#register") {
      setIsFormOpen(true);
    }
  }, []);

  const closeRegistrationForm = () => {
    setIsFormOpen(false);
    if (window.location.hash === "#register") {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`
      );
    }
  };

  const activePotlucks = getActivePotlucks(faithPotlucks);

  const upcomingFaithFormationEvents = (() => {
    const now = new Date();
    const lastScheduleDate =
      getLatestRecurringScheduleEndDate("faith-formation");
    const allEvents = [...staticEvents];

    if (lastScheduleDate) {
      const month = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastMonth = new Date(
        lastScheduleDate.getFullYear(),
        lastScheduleDate.getMonth(),
        1
      );

      while (month <= lastMonth) {
        allEvents.push(
          ...generateRecurringEventsForMonth(
            month.getMonth(),
            month.getFullYear()
          )
        );
        month.setMonth(month.getMonth() + 1);
      }
    }

    return allEvents
      .filter(event => {
        if (event.date < now) return false;
        const title = event.title.toLowerCase();
        return (
          title.includes("family formation") ||
          title.includes("wednesday family faith formation") ||
          event.organizationTags?.includes("faith-formation") ||
          event.linkedOpportunityId === "wednesday-night-supper"
        );
      })
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  })();

  const tuitionCost = Math.min(
    formData.numberOfChildren * 25,
    formData.isMember === "Yes" ? 50 : 75
  );

  const handleNumberOfChildrenChange = (num: number) => {
    const newChildren = [...formData.children];
    if (num > formData.numberOfChildren) {
      for (let i = formData.numberOfChildren; i < num; i++) {
        newChildren.push(createDefaultChildData());
      }
    } else {
      newChildren.splice(num);
    }
    setFormData(prev => ({
      ...prev,
      numberOfChildren: num,
      children: newChildren,
      sameEmergencyContact: num > 1 ? prev.sameEmergencyContact : false,
    }));
  };

  const handleChildTextChange = (
    childIndex: number,
    field: Exclude<keyof ChildData, "sacraments">,
    value: string
  ) => {
    setFormData(previous => ({
      ...previous,
      children: previous.children.map((child, index) => {
        if (
          index === childIndex ||
          (previous.sameEmergencyContact &&
            field.startsWith("emergencyContact"))
        ) {
          return { ...child, [field]: value };
        }
        return child;
      }),
    }));
  };

  const handleParentChange = (
    parent: "parent1" | "parent2",
    field: keyof ParentData,
    value: string
  ) => {
    setFormData(previous => ({
      ...previous,
      [parent]: { ...previous[parent], [field]: value },
    }));
  };

  const handleSameEmergencyContactChange = (checked: boolean) => {
    setFormData(previous => {
      if (!checked) return { ...previous, sameEmergencyContact: false };
      const emergencyContactGuardianFirstName =
        previous.children[0].emergencyContactGuardianFirstName;
      const children = previous.children.map(child => ({
        ...child,
        emergencyContactGuardianFirstName,
      }));
      return { ...previous, sameEmergencyContact: true, children };
    });
  };

  const handleSecondParentChange = (hasSecondParent: boolean) => {
    setFormData(previous => ({ ...previous, hasSecondParent }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (
      formData.children.some(
        child => !child.emergencyContactGuardianFirstName.trim()
      )
    ) {
      window.alert(
        "Please enter an emergency contact guardian first name for each child."
      );
      return;
    }
    const payload: Record<string, string> = {
      number_of_children: String(formData.numberOfChildren),
      same_emergency_contact: String(formData.sameEmergencyContact),
      has_second_parent: String(formData.hasSecondParent),
      parent_2_different_address: String(formData.parent2DifferentAddress),
      street_address: formData.streetAddress.trim(),
      city: formData.city.trim(),
      zip_code: formData.zipCode.trim(),
      is_member: formData.isMember,
      parent_2_street_address: formData.parent2DifferentAddress
        ? formData.parent2StreetAddress.trim()
        : "",
      parent_2_city: formData.parent2DifferentAddress
        ? formData.parent2City.trim()
        : "",
      parent_2_zip_code: formData.parent2DifferentAddress
        ? formData.parent2ZipCode.trim()
        : "",
    };
    [formData.parent1, formData.parent2].forEach((parent, index) => {
      const prefix = `parent_${index + 1}_`;
      payload[`${prefix}first_name`] = parent.firstName.trim();
      payload[`${prefix}last_name`] = parent.lastName.trim();
      payload[`${prefix}relationship`] = parent.relationship;
      payload[`${prefix}other_relationship`] =
        parent.relationship === "Other" ? parent.otherRelationship.trim() : "";
      payload[`${prefix}cell`] = parent.cell.trim();
      payload[`${prefix}religion`] = parent.religion.trim();
      payload[`${prefix}email`] = parent.email.trim();
    });
    formData.children.forEach((child, index) => {
      const prefix = `child_${index + 1}_`;
      payload[`${prefix}first_name`] = child.firstName.trim();
      payload[`${prefix}last_name`] = child.lastName.trim();
      payload[`${prefix}grade`] = child.grade.trim();
      payload[`${prefix}date_of_birth`] = child.dateOfBirth;
      payload[`${prefix}school`] = child.school.trim();
      payload[`${prefix}emergency_contact_guardian_first_name`] =
        child.emergencyContactGuardianFirstName.trim();
      payload[`${prefix}sacraments_received`] = Object.entries(child.sacraments)
        .filter(([, received]) => received)
        .map(([sacrament]) => sacrament)
        .join(", ");
    });

    reviewSubmission(
      "Wednesday Family Faith Formation Registration",
      {
        ...payload,
        tuition_owed: `$${tuitionCost}`,
      },
      async () => {
        setIsSubmitting(true);
        try {
          await submitForm("faith_formation_registration", payload);
          setRegistrationSuccessTuition(tuitionCost);
          setIsSubmitting(false);
          setIsFormOpen(false);
          setFormData(createDefaultFormData());
        } catch (error) {
          console.error("Wednesday Family Faith Formation registration failed:", error);
          alert(
            error instanceof Error
              ? error.message
              : "We could not submit your registration. Please try again."
          );
          setIsSubmitting(false);
        }
      }
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fbfaf6]">
      <Header donateUrl={FAITH_FORMATION_DONATION_URL} />
      <div className="pt-[69px]" />

      <section className="relative overflow-hidden bg-[#fbfaf6] py-16 md:py-20">
        <div
          className="absolute -right-20 -top-24 size-80 rounded-full bg-[#b8954f]/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="container relative grid gap-10 md:grid-cols-[1.18fr_0.82fr] md:items-end mx-auto px-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#9b762f]">
              <BookOpen className="size-4" aria-hidden="true" /> Growing in
              Faith
            </p>
            <h1 className="mt-4 max-w-3xl font-serif text-5xl font-bold leading-[0.98] text-primary md:text-7xl">
              {faithFormationSettings.pageTitle}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              {faithFormationSettings.introduction}
            </p>
            <div className="mt-6 max-w-xl rounded-2xl border border-primary/10 bg-white/80 p-4 shadow-sm backdrop-blur-sm">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9b762f]">
                Wednesday Evening Schedule
              </p>
              <div className="mt-3 flex flex-wrap gap-6 text-sm font-semibold text-primary">
                <span>Meal: {faithFormationSettings.mealTime}</span>
                <span>Classes: {faithFormationSettings.classTime}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 mt-8">
              {faithFormationSettings.showRegistrationButton !== false &&
                (faithFormationSettings.registrationUrl ||
                faithFormationSettings.registrationFlyer ? (
                  <a
                    href={
                      faithFormationSettings.registrationUrl ||
                      faithFormationSettings.registrationFlyer
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-md bg-accent px-8 py-6 font-bold uppercase tracking-widest text-white shadow-lg transition-colors hover:bg-accent/90"
                  >
                    {faithFormationSettings.registrationLabel ||
                      "Register Here"}
                  </a>
                ) : (
                  <Button
                    onClick={() => setIsFormOpen(true)}
                    size="lg"
                    className="bg-accent hover:bg-accent/90 text-white px-8 py-6 font-bold uppercase tracking-widest shadow-lg"
                  >
                    {faithFormationSettings.registrationLabel ||
                      "Register Here"}
                  </Button>
                ))}
              {faithFormationSettings.showSignupButton !== false &&
                (faithFormationSettings.signupUrl ||
                  faithFormationSettings.signupFlyer) && (
                  <a
                    href={
                      faithFormationSettings.signupUrl ||
                      faithFormationSettings.signupFlyer
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-white text-accent border-2 border-accent hover:bg-accent/10 px-8 py-2 font-bold uppercase tracking-widest shadow-lg transition-all rounded-md"
                  >
                    {faithFormationSettings.signupLabel}
                  </a>
                )}
              {faithFormationSettings.showClassroomMapButton !== false &&
                (faithFormationSettings.classroomMapUrl ||
                  faithFormationSettings.classroomMapFlyer) && (
                  <a
                    href={
                      faithFormationSettings.classroomMapUrl ||
                      faithFormationSettings.classroomMapFlyer
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-white text-accent border-2 border-accent hover:bg-accent/10 px-8 py-2 font-bold uppercase tracking-widest shadow-lg transition-all rounded-md"
                  >
                    <FileText size={18} />{" "}
                    {faithFormationSettings.classroomMapLabel}
                  </a>
                )}
            </div>
          </div>
          <aside className="flex flex-col gap-5 pl-6 md:mb-1">
            {upcomingFaithFormationEvents.length > 0 && (
              <>
                <Link
                  href="/events?view=calendar"
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-accent bg-white px-5 py-3 text-center text-xs font-bold uppercase tracking-widest text-accent shadow-sm transition-colors hover:bg-accent/10 md:hidden"
                >
                  Upcoming formation nights calendar <ArrowRight size={15} />
                </Link>
                <div className="hidden rounded-3xl border border-primary/10 bg-white/80 p-4 shadow-sm backdrop-blur-sm md:block">
                  <div className="mb-4 flex items-center justify-between gap-3 border-b border-primary/10 pb-3">
                    <div>
                      <h2 className="mt-1 font-serif text-2xl font-bold text-primary">
                        Upcoming Formation Nights
                      </h2>
                    </div>
                  </div>
                  <div className="max-h-[460px] space-y-3 overflow-y-auto pr-1">
                    {upcomingFaithFormationEvents.map(event => (
                      <EventCard
                        key={event.id}
                        event={event}
                        highlighted={false}
                        navigate={navigate}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}
          </aside>
        </div>
      </section>

      <main className="flex-grow py-12">
        <div className="container mx-auto px-4">
          <MinimalAccordion
            items={[
              {
                id: "programs",
                title: "Explore Our Programs",
                content: (
                  <MinimalAccordion
                    nested
                    items={faithCategories.map(category => ({
                      id: category.id,
                      title: category.title,
                      content: (
                        <div className="text-base leading-relaxed text-muted-foreground">
                          <p>{category.shortDescription}</p>
                          <p className="mt-2 text-sm">
                            <span className="font-semibold text-primary">
                              Ages:
                            </span>{" "}
                            {category.ageRange}
                          </p>
                          <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                            <div>
                              <dt className="font-semibold text-primary">
                                Meeting time
                              </dt>
                              <dd>{category.meetingTime}</dd>
                            </div>
                            <div>
                              <dt className="font-semibold text-primary">
                                Classroom
                              </dt>
                              <dd>{category.location}</dd>
                            </div>
                          </dl>
                          <Link
                            href={`/faith-formation/${category.id}`}
                            className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-primary/90"
                          >
                            Learn More <ArrowRight size={14} />
                          </Link>
                        </div>
                      ),
                    }))}
                  />
                ),
              },
              {
                id: "potlucks",
                title: "Potlucks",
                content:
                  activePotlucks.length > 0 ? (
                    <ul className="divide-y divide-primary/10 border-y border-primary/10">
                      {activePotlucks.map(potluck => (
                        <li key={`${potluck.url}-${potluck.expiresOn}`}>
                          <a
                            href={potluck.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-4 py-4 font-medium text-primary transition-colors hover:text-accent"
                          >
                            {potluck.label}
                            <ArrowRight size={16} aria-hidden="true" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="py-4 text-muted-foreground">
                      There are no current potluck sign-ups.
                    </p>
                  ),
              },
              {
                id: "ocia",
                title: "Order of Christian Initiation of Adults (OCIA)",
                content: (
                  <div className="space-y-5 text-muted-foreground">
                    <section>
                      <h3 className="font-semibold text-primary">What is OCIA?</h3>
                      <p className="mt-2">
                        The Order of Christian Initiation of Adults (OCIA) is a gradual journey of conversion, discovery, and initiation into the Catholic Christian community. It provides a welcoming space to encounter God and respond to His invitation to a new way of life in the Catholic faith. Grounded in respect for each person&apos;s unique faith journey, OCIA offers an extended period of prayer, study, and fellowship where you can grow in your relationship with God and our parish community.
                      </p>
                    </section>
                    <section>
                      <h3 className="font-semibold text-primary">Who is OCIA for?</h3>
                      <p className="mt-2">OCIA is open to anyone seeking to explore the Catholic faith or complete their initiation, including:</p>
                      <ul className="mt-2 list-disc space-y-2 pl-6">
                        <li>Unbaptized adults who wish to receive the sacraments of Baptism, Confirmation, and Eucharist (Holy Communion) in the Catholic Church.</li>
                        <li>Baptized Christians from other denominations who wish to enter into full communion with the Catholic Church by receiving the sacraments of Confirmation and Eucharist.</li>
                        <li>Baptized Catholics who have not yet completed their sacramental initiation and wish to receive Confirmation and Eucharist.</li>
                      </ul>
                    </section>
                    <section>
                      <h3 className="font-semibold text-primary">How does OCIA work?</h3>
                      <p className="mt-2">
                        Our journey is inspired by the earliest Christians described in Acts 2:42, who &ldquo;devoted themselves to the apostles&apos; teaching and fellowship, to the breaking of bread and the prayers.&rdquo; Each week, we live out this model as we walk through the Catechism of the Catholic Church:
                      </p>
                      <ul className="mt-3 list-disc space-y-2 pl-6">
                        <li><strong className="text-primary">The Apostles&apos; Teaching:</strong> We explore the core truths of what Catholics believe, how we celebrate, and how we live out the Gospel, guided by Scripture and the Catechism.</li>
                        <li><strong className="text-primary">Fellowship:</strong> You&apos;ll walk alongside others who are asking questions and striving to live Gospel values, building genuine friendships along the way.</li>
                        <li><strong className="text-primary">Breaking of Bread &amp; Prayer:</strong> We learn to pray together and reflect on the sacraments, preparing our hearts to enter more deeply into the life of the Church and the Eucharist.</li>
                      </ul>
                      <p className="mt-3">
                        The process begins with a period of inquiry—an open, no-pressure environment to ask honest questions about the Catholic faith. Taking that first step to inquire does not commit you to becoming Catholic; it is simply an invitation to come and see.
                      </p>
                    </section>
                  </div>
                ),
              },
              {
                id: "parish-pastoral-council",
                title: "Parish Pastoral Council",
                content: (
                  <div className="space-y-5 text-muted-foreground">
                    <p>
                      The Parish Pastoral Council is a consultative group of parishioners called to work alongside our pastor to foster the spiritual and pastoral life of our parish. Rather than managing day-to-day operations or finances, the council serves as a listening ear and a source of practical wisdom for the whole community.
                    </p>
                    <p>
                      Rooted in the mission of the Church, our council gathers to investigate, ponder, and recommend—specifically by:
                    </p>
                    <ul className="list-disc space-y-2 pl-6">
                      <li><strong className="text-primary">Listening to the community:</strong> Hearing the needs, hopes, and concerns of parishioners across all ages and ministries.</li>
                      <li><strong className="text-primary">Discerning pastoral goals:</strong> Looking at the big picture of parish life to see what is going well, where we can grow, and how we can better live out the Gospel.</li>
                      <li><strong className="text-primary">Building unity and mission:</strong> Encouraging parishioners to share their gifts in worship, faith formation, fellowship, and service.</li>
                    </ul>
                    <section>
                      <h3 className="font-semibold text-primary">What to Expect</h3>
                      <ul className="mt-2 list-disc space-y-2 pl-6">
                        <li><strong className="text-primary">A consultative role:</strong> In accordance with Canon Law, the council advises and assists the pastor, who holds final decision-making responsibility. We seek consensus through prayerful discussion rather than majority-rules voting.</li>
                        <li><strong className="text-primary">Whole-parish focus:</strong> Council members set aside individual preferences to look out for the good of the entire parish community.</li>
                      </ul>
                    </section>
                  </div>
                ),
              },
              {
                id: "wednesday-night-faith-formation",
                title: "Wednesday Night Faith Formation",
                content: (
                  <div className="space-y-5 text-muted-foreground">
                    <p>
                      Join us every Wednesday evening as our parish gathers—from our youngest children to adults—to grow in our relationship with Christ, deepen our understanding of the Catholic faith, and build community together. Because parents are the primary educators of their children in the faith, our Wednesday nights are designed to walk alongside and support the whole family rather than serve as a &ldquo;drop-off&rdquo; program.
                    </p>
                    <section>
                      <h3 className="font-semibold text-primary">Programs for All Ages</h3>
                      <ul className="mt-2 list-disc space-y-3 pl-6">
                        <li><strong className="text-primary">Catechesis of the Good Shepherd (typically ages 3–6 for Level 1 and up to age 9 for Level 2):</strong> Using a Montessori-based, hands-on approach, our youngest parishioners encounter Scripture and the liturgy in a prepared, quiet space called an atrium. Rather than traditional classroom lectures, CGS emphasizes wonder, joy, and listening to the Good Shepherd at each child&apos;s own pace.</li>
                        <li><strong className="text-primary">Elementary &amp; Middle School Formation (typically Grades K–8):</strong> Students are guided through the story of salvation in Scripture, the four pillars of the Catechism (the Creed, the Sacraments, the Commandments, and Prayer), and the lives of the saints—helping them build a lasting foundation in the truth, beauty, and goodness of the Catholic faith.</li>
                        <li><strong className="text-primary">Confirmation Preparation (typically Grades 9–10):</strong> A dedicated, multi-year journey designed to prepare teens to live fully as witnesses of Christ. Preparation includes regular class attendance, Mass participation, retreats, service, and choosing a sponsor.</li>
                        <li><strong className="text-primary">Community &amp; Adult Options:</strong> While children and teens are in class, the whole family is invited into parish life through an optional family dinner, Mass, weekly Eucharistic Adoration, or adult faith formation—giving parents the opportunity to pray, serve, or study alongside our community.</li>
                      </ul>
                    </section>
                    <section>
                      <h3 className="font-semibold text-primary">What Other Parishes Emphasize (Reference Notes)</h3>
                      <ul className="mt-2 list-disc space-y-2 pl-6">
                        <li><strong className="text-primary">Parents as Primary Educators:</strong> Parishes frequently quote the Church&apos;s teaching that parents are the first educators of their children in the faith, framing Wednesday nights as a support system for the whole family rather than a &ldquo;drop-off&rdquo; program.</li>
                        <li><strong className="text-primary">Catechesis of the Good Shepherd (CGS):</strong> Described as a Montessori-based, hands-on approach where children (typically ages 3–6 for Level 1, and up to age 9 for Level 2) encounter Scripture and the liturgy in a prepared, quiet space called an atrium. Parishes emphasize wonder, joy, and listening to the Good Shepherd rather than traditional classroom lectures.</li>
                        <li><strong className="text-primary">Biblical Teachings &amp; Catechism:</strong> Programs for elementary and middle schoolers highlight guiding students through the story of salvation in Scripture, the four pillars of the Catechism (Creed, Sacraments, Commandments, Prayer), and the lives of the saints.</li>
                        <li><strong className="text-primary">Confirmation Preparation:</strong> Framed as a multi-year or dedicated journey involving regular class attendance, Mass participation, retreats, service, and choosing a sponsor—with the goal of preparing teens to live fully as witnesses of Christ.</li>
                        <li><strong className="text-primary">Community &amp; Adult Options:</strong> Many parishes weave in an optional family dinner, Mass, or weekly Adoration / adult faith formation so parents can pray, serve, or study while their kids are in class.</li>
                      </ul>
                    </section>
                  </div>
                ),
              },
              {
                id: "forms-and-downloads",
                title: "Forms & Downloads",
                content:
                  faithFormationDocuments.length > 0 ? (
                    <ul className="divide-y divide-primary/10 border-y border-primary/10">
                      {faithFormationDocuments.map((document, index) => (
                        <li
                          key={`${document.file}-${index}`}
                          className="py-4"
                        >
                          <a
                            href={document.file}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-4 font-semibold text-primary transition-colors hover:text-accent"
                          >
                            <span className="flex items-center gap-2">
                              <FileText size={16} aria-hidden="true" />
                              {document.title}
                            </span>
                            <ArrowRight size={16} aria-hidden="true" />
                          </a>
                          {document.description && (
                            <p className="mt-2 text-sm text-muted-foreground">
                              {document.description}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="py-4 text-muted-foreground">
                      Forms and downloads will be added soon.
                    </p>
                  ),
              },
              {
                id: "faqs",
                title: "Frequently Asked Questions",
                content:
                  faithFormationFaqs.length > 0 ? (
                    <div className="divide-y divide-primary/10">
                      {faithFormationFaqs.map((faq, index) => (
                        <section
                          key={`${faq.question}-${index}`}
                          className="py-5 first:pt-0 last:pb-0"
                        >
                          <h3 className="font-semibold text-primary">
                            {faq.question}
                          </h3>
                          {faq.answer && (
                            <CmsMarkdown className="mt-2 text-muted-foreground">
                              {faq.answer}
                            </CmsMarkdown>
                          )}
                          <FaithFormationResourceLinks
                            resources={faq.resources}
                          />
                        </section>
                      ))}
                    </div>
                  ) : (
                    <p className="py-4 text-muted-foreground">
                      Frequently asked questions will be added soon.
                    </p>
                  ),
              },
              {
                id: "events-and-fundraisers",
                title: "Upcoming Events & Fundraisers",
                content:
                  faithFormationEvents.length > 0 ? (
                    <MinimalAccordion
                      nested
                      items={faithFormationEvents.map((event, index) => ({
                        id: `event-fundraiser-${index}`,
                        title: event.title,
                        content: (
                          <div className="text-base leading-relaxed text-muted-foreground">
                            {event.date && (
                              <p className="text-sm font-medium text-accent">
                                {event.date}
                              </p>
                            )}
                            {event.description && (
                              <CmsMarkdown className="mt-2">
                                {event.description}
                              </CmsMarkdown>
                            )}
                            <FaithFormationResourceLinks
                              resources={event.resources}
                            />
                            {event.title === "Damascus Camp" && (
                              <Link
                                href="/damascus-camp"
                                className="mt-5 inline-flex items-center rounded-full bg-primary px-5 py-3 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-primary/90"
                              >
                                View Damascus Camp Details
                              </Link>
                            )}
                          </div>
                        ),
                      }))}
                    />
                  ) : (
                    <p className="py-4 text-muted-foreground">
                      There are no upcoming events or fundraisers posted.
                    </p>
                  ),
              },
            ]}
          />
        </div>
      </main>

      {isFormOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-primary/40 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl my-8 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-primary p-6 text-white flex justify-between items-center">
              <div>
                <h3 className="font-serif text-2xl font-bold">
                  Program Registration
                </h3>
                <p className="text-xs text-white/70 uppercase tracking-widest mt-1">
                  Wednesday Family Faith Formation 2026-2027
                </p>
              </div>
              <button
                onClick={closeRegistrationForm}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
                aria-label="Close registration form"
              >
                <X size={24} />
              </button>
            </div>

            <form
              className="p-8 space-y-8 max-h-[80vh] overflow-y-auto custom-scrollbar"
              onSubmit={handleSubmit}
            >
              <div className="bg-accent/5 p-6 rounded-2xl border border-accent/10">
                <h4 className="font-bold text-primary mb-2 flex items-center gap-2">
                  Registration Information
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Please fill out the form below to register your children for
                  our Wednesday Family Faith Formation programs.{" "}
                  {faithFormationSettings.classNote}
                </p>
              </div>

              <section className="space-y-5">
                <div className="space-y-2">
                  <label
                    htmlFor="numberOfChildren"
                    className="text-xs font-bold text-primary uppercase tracking-widest"
                  >
                    How many children?
                  </label>
                  <select
                    id="numberOfChildren"
                    value={formData.numberOfChildren}
                    onChange={event =>
                      handleNumberOfChildrenChange(Number(event.target.value))
                    }
                    className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                  >
                    {Array.from({ length: 12 }, (_, index) => index + 1).map(
                      number => (
                        <option key={number} value={number}>
                          {number} {number === 1 ? "Child" : "Children"}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <section className="space-y-5 border-t border-gray-100 pt-8">
                  <h4 className="font-bold text-primary uppercase tracking-widest text-sm">
                    Guardian 1
                  </h4>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <label className="space-y-2 text-sm font-medium text-primary">
                      First name
                      <input
                        required
                        type="text"
                        value={formData.parent1.firstName}
                        onChange={event =>
                          handleParentChange(
                            "parent1",
                            "firstName",
                            event.target.value
                          )
                        }
                        className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                      />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-primary">
                      Last name
                      <input
                        required
                        type="text"
                        value={formData.parent1.lastName}
                        onChange={event =>
                          handleParentChange(
                            "parent1",
                            "lastName",
                            event.target.value
                          )
                        }
                        className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                      />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-primary">
                      Relationship to child
                      <select
                        required
                        value={formData.parent1.relationship}
                        onChange={event =>
                          handleParentChange(
                            "parent1",
                            "relationship",
                            event.target.value
                          )
                        }
                        className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                      >
                        <option value="">Select relationship</option>
                        <option>Father</option>
                        <option>Mother</option>
                        <option>Other</option>
                      </select>
                    </label>
                    {formData.parent1.relationship === "Other" && (
                      <label className="space-y-2 text-sm font-medium text-primary">
                        Please specify relationship
                        <input
                          required
                          type="text"
                          value={formData.parent1.otherRelationship}
                          onChange={event =>
                            handleParentChange(
                              "parent1",
                              "otherRelationship",
                              event.target.value
                            )
                          }
                          className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                        />
                      </label>
                    )}
                    <fieldset className="space-y-2">
                      <legend className="text-sm font-medium text-primary">
                        Member at St. Thérèse?
                      </legend>
                      <div className="flex gap-4">
                        {["Yes", "No"].map(answer => (
                          <label
                            key={answer}
                            className="flex items-center gap-2 text-sm text-muted-foreground"
                          >
                            <input
                              required
                              type="radio"
                              name="isMember"
                              value={answer}
                              checked={formData.isMember === answer}
                              onChange={event =>
                                setFormData(previous => ({
                                  ...previous,
                                  isMember: event.target.value,
                                }))
                              }
                              className="accent-primary"
                            />
                            {answer}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <label className="space-y-2 text-sm font-medium text-primary">
                      Cell
                      <input
                        required
                        type="tel"
                        autoComplete="tel"
                        value={formData.parent1.cell}
                        onChange={event =>
                          handleParentChange(
                            "parent1",
                            "cell",
                            event.target.value
                          )
                        }
                        className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                      />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-primary">
                      Religion
                      <input
                        required
                        type="text"
                        value={formData.parent1.religion}
                        onChange={event =>
                          handleParentChange(
                            "parent1",
                            "religion",
                            event.target.value
                          )
                        }
                        className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                      />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-primary">
                      Email
                      <input
                        required
                        type="email"
                        autoComplete="email"
                        value={formData.parent1.email}
                        onChange={event =>
                          handleParentChange(
                            "parent1",
                            "email",
                            event.target.value
                          )
                        }
                        className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                      />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-primary md:col-span-2">
                      Address
                      <input
                        required
                        type="text"
                        autoComplete="street-address"
                        value={formData.streetAddress}
                        onChange={event =>
                          setFormData(previous => ({
                            ...previous,
                            streetAddress: event.target.value,
                          }))
                        }
                        className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                      />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-primary">
                      City
                      <input
                        required
                        type="text"
                        autoComplete="address-level2"
                        value={formData.city}
                        onChange={event =>
                          setFormData(previous => ({
                            ...previous,
                            city: event.target.value,
                          }))
                        }
                        className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                      />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-primary">
                      Zipcode
                      <input
                        required
                        type="text"
                        autoComplete="postal-code"
                        value={formData.zipCode}
                        onChange={event =>
                          setFormData(previous => ({
                            ...previous,
                            zipCode: event.target.value,
                          }))
                        }
                        className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                      />
                    </label>
                  </div>

                  <label className="flex items-center gap-2 text-sm text-primary">
                    <input
                      type="checkbox"
                      checked={formData.hasSecondParent}
                      onChange={event =>
                        handleSecondParentChange(event.target.checked)
                      }
                      className="accent-primary"
                    />
                    Add Guardian 2
                  </label>

                  {formData.hasSecondParent && (
                    <div className="space-y-5 rounded-2xl border-2 border-gray-100 p-6">
                      <h5 className="font-bold text-primary">Guardian 2</h5>
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <label className="space-y-2 text-sm font-medium text-primary">
                          First name
                          <input
                            required
                            type="text"
                            value={formData.parent2.firstName}
                            onChange={event =>
                              handleParentChange(
                                "parent2",
                                "firstName",
                                event.target.value
                              )
                            }
                            className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                          />
                        </label>
                        <label className="space-y-2 text-sm font-medium text-primary">
                          Last name
                          <input
                            required
                            type="text"
                            value={formData.parent2.lastName}
                            onChange={event =>
                              handleParentChange(
                                "parent2",
                                "lastName",
                                event.target.value
                              )
                            }
                            className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                          />
                        </label>
                        <label className="space-y-2 text-sm font-medium text-primary">
                          Relationship to child
                          <select
                            required
                            value={formData.parent2.relationship}
                            onChange={event =>
                              handleParentChange(
                                "parent2",
                                "relationship",
                                event.target.value
                              )
                            }
                            className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                          >
                            <option value="">Select relationship</option>
                            <option>Father</option>
                            <option>Mother</option>
                            <option>Other</option>
                          </select>
                        </label>
                        {formData.parent2.relationship === "Other" && (
                          <label className="space-y-2 text-sm font-medium text-primary">
                            Please specify relationship
                            <input
                              required
                              type="text"
                              value={formData.parent2.otherRelationship}
                              onChange={event =>
                                handleParentChange(
                                  "parent2",
                                  "otherRelationship",
                                  event.target.value
                                )
                              }
                              className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                            />
                          </label>
                        )}
                        <label className="space-y-2 text-sm font-medium text-primary">
                          Cell
                          <input
                            required
                            type="tel"
                            value={formData.parent2.cell}
                            onChange={event =>
                              handleParentChange(
                                "parent2",
                                "cell",
                                event.target.value
                              )
                            }
                            className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                          />
                        </label>
                        <label className="space-y-2 text-sm font-medium text-primary">
                          Religion
                          <input
                            required
                            type="text"
                            value={formData.parent2.religion}
                            onChange={event =>
                              handleParentChange(
                                "parent2",
                                "religion",
                                event.target.value
                              )
                            }
                            className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                          />
                        </label>
                        <label className="space-y-2 text-sm font-medium text-primary md:col-span-2">
                          Email
                          <input
                            required
                            type="email"
                            value={formData.parent2.email}
                            onChange={event =>
                              handleParentChange(
                                "parent2",
                                "email",
                                event.target.value
                              )
                            }
                            className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                          />
                        </label>
                      </div>
                      <label className="flex items-center gap-2 text-sm text-primary">
                        <input
                          type="checkbox"
                          checked={formData.parent2DifferentAddress}
                          onChange={event =>
                            setFormData(previous => ({
                              ...previous,
                              parent2DifferentAddress: event.target.checked,
                            }))
                          }
                          className="accent-primary"
                        />
                        Guardians live separately — enter Guardian 2&apos;s
                        address
                      </label>
                      {formData.parent2DifferentAddress && (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          <label className="space-y-2 text-sm font-medium text-primary md:col-span-2">
                            Address
                            <input
                              required
                              type="text"
                              value={formData.parent2StreetAddress}
                              onChange={event =>
                                setFormData(previous => ({
                                  ...previous,
                                  parent2StreetAddress: event.target.value,
                                }))
                              }
                              className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                            />
                          </label>
                          <label className="space-y-2 text-sm font-medium text-primary">
                            City
                            <input
                              required
                              type="text"
                              value={formData.parent2City}
                              onChange={event =>
                                setFormData(previous => ({
                                  ...previous,
                                  parent2City: event.target.value,
                                }))
                              }
                              className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                            />
                          </label>
                          <label className="space-y-2 text-sm font-medium text-primary">
                            Zipcode
                            <input
                              required
                              type="text"
                              value={formData.parent2ZipCode}
                              onChange={event =>
                                setFormData(previous => ({
                                  ...previous,
                                  parent2ZipCode: event.target.value,
                                }))
                              }
                              className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                            />
                          </label>
                        </div>
                      )}
                    </div>
                  )}
                </section>

                {formData.children.map((child, index) => (
                  <div
                    key={index}
                    className="space-y-5 rounded-2xl border-2 border-gray-100 p-6"
                  >
                    <h4 className="font-bold text-primary uppercase tracking-widest text-sm">
                      Child {index + 1}
                    </h4>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <label className="space-y-2 text-sm font-medium text-primary">
                        First name
                        <input
                          required
                          type="text"
                          autoComplete="given-name"
                          value={child.firstName}
                          onChange={event =>
                            handleChildTextChange(
                              index,
                              "firstName",
                              event.target.value
                            )
                          }
                          className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                        />
                      </label>
                      <label className="space-y-2 text-sm font-medium text-primary">
                        Last name
                        <input
                          required
                          type="text"
                          autoComplete="family-name"
                          value={child.lastName}
                          onChange={event =>
                            handleChildTextChange(
                              index,
                              "lastName",
                              event.target.value
                            )
                          }
                          className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                        />
                      </label>
                      <label className="space-y-2 text-sm font-medium text-primary">
                        Grade
                        <input
                          required
                          type="text"
                          value={child.grade}
                          onChange={event =>
                            handleChildTextChange(
                              index,
                              "grade",
                              event.target.value
                            )
                          }
                          className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                        />
                      </label>
                      <label className="space-y-2 text-sm font-medium text-primary">
                        Date of Birth
                        <input
                          required
                          type="date"
                          value={child.dateOfBirth}
                          onChange={event =>
                            handleChildTextChange(
                              index,
                              "dateOfBirth",
                              event.target.value
                            )
                          }
                          className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                        />
                      </label>
                      <label className="space-y-2 text-sm font-medium text-primary md:col-span-2">
                        School Attends
                        <input
                          required
                          type="text"
                          value={child.school}
                          onChange={event =>
                            handleChildTextChange(
                              index,
                              "school",
                              event.target.value
                            )
                          }
                          className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                        />
                      </label>
                    </div>

                    <fieldset className="space-y-3">
                      <legend className="text-xs font-bold uppercase tracking-widest text-primary">
                        Sacraments
                      </legend>
                      <div className="flex flex-wrap gap-4">
                        {(
                          [
                            ["baptism", "Baptism"],
                            ["reconciliation", "Reconciliation"],
                            ["eucharist", "Eucharist"],
                            ["confirmation", "Confirmation"],
                          ] as const
                        ).map(([key, label]) => (
                          <label
                            key={key}
                            className="flex items-center gap-2 text-sm text-muted-foreground"
                          >
                            <input
                              type="checkbox"
                              checked={child.sacraments[key]}
                              onChange={event =>
                                setFormData(previous => ({
                                  ...previous,
                                  children: previous.children.map(
                                    (item, childIndex) =>
                                      childIndex === index
                                        ? {
                                            ...item,
                                            sacraments: {
                                              ...item.sacraments,
                                              [key]: event.target.checked,
                                            },
                                          }
                                        : item
                                  ),
                                }))
                              }
                              className="accent-primary"
                            />
                            {label}
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    {formData.children.length > 1 && index === 0 && (
                      <label className="flex items-center gap-2 text-sm text-primary">
                        <input
                          type="checkbox"
                          checked={formData.sameEmergencyContact}
                          onChange={event =>
                            handleSameEmergencyContactChange(
                              event.target.checked
                            )
                          }
                          className="accent-primary"
                        />
                        Apply to all children if the same
                      </label>
                    )}

                    {(!formData.sameEmergencyContact || index === 0) && (
                      <fieldset className="space-y-3">
                        <legend className="text-xs font-bold uppercase tracking-widest text-primary">
                          Emergency contact guardian first name
                        </legend>
                        <input
                          required
                          type="text"
                          value={child.emergencyContactGuardianFirstName}
                          onChange={event =>
                            handleChildTextChange(
                              index,
                              "emergencyContactGuardianFirstName",
                              event.target.value
                            )
                          }
                          className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 outline-none focus:border-primary"
                        />
                      </fieldset>
                    )}
                  </div>
                ))}
              </section>

              <section className="space-y-4 border-t border-gray-100 pt-8">
                <h4 className="font-bold text-primary uppercase tracking-widest text-sm">
                  Tuition Fees
                </h4>
                <div className="rounded-2xl bg-primary/5 p-6">
                  <p className="text-sm text-muted-foreground">
                    {formData.isMember
                      ? formData.isMember === "Yes"
                        ? "$25 per child for parishioners; $50 maximum per family."
                        : "$25 per child for non-parishioners; $75 maximum per family."
                      : "Registration is $25 per child, up to $50 per family for parishioners or $75 per family for non-parishioners."}
                  </p>
                  <p className="mt-1 font-serif text-3xl font-bold text-primary">
                    {formData.isMember
                      ? `$${tuitionCost} total for ${formData.numberOfChildren} ${formData.numberOfChildren === 1 ? "child" : "children"}`
                      : "Select parish membership to calculate tuition"}
                  </p>
                  <p className="mt-4 text-sm text-muted-foreground">
                    Tuition fees can be paid using our secure Wednesday Family Faith Formation
                    giving link.
                  </p>
                  <a
                    href={FAITH_FORMATION_DONATION_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex rounded-full bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary/90"
                  >
                    Donate to the Church
                  </a>
                </div>
              </section>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-primary hover:bg-primary/90 py-6 text-sm font-bold uppercase tracking-widest"
              >
                {isSubmitting ? "Processing..." : "Review Registration"}
              </Button>
            </form>
          </div>
        </div>
      )}
      {registrationSuccessTuition !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/40 p-4 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="registration-success-title"
            className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-2xl"
          >
            <h2
              id="registration-success-title"
              className="font-serif text-2xl font-bold text-primary"
            >
              Thank you for registering!
            </h2>
            <p className="mt-4 text-muted-foreground">
              Total cost due: ${registrationSuccessTuition}. Please make your
              donation using the Wednesday Family Faith Formation link below.
            </p>
            <a
              href={FAITH_FORMATION_DONATION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex rounded-full bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary/90"
            >
              Donate to Wednesday Family Faith Formation
            </a>
            <p className="mt-5 text-muted-foreground">
              If you have questions, please reach out to Bobby Myers at{" "}
              <a
                className="font-medium text-primary underline"
                href="mailto:Bobby@strcstaff.org"
              >
                Bobby@strcstaff.org
              </a>
              .
            </p>
            <Button
              type="button"
              className="mt-6 w-full"
              onClick={() => setRegistrationSuccessTuition(null)}
            >
              Close
            </Button>
          </section>
        </div>
      )}
      {reviewDialog}
      <Footer />
    </div>
  );
}
