import { Link } from 'wouter';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Card } from '@/components/ui/card';
import {
    FileText,
    Phone,
    Mail,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import BulletinView, {
    Bulletin as BulletinType,
    defaultContactInfo,
} from './BulletinView';
import {
    getCurrentWeekRange,
    getPdfUrlForWeek,
    formatBulletinRange,
    formatDateKey,
    BulletinCMS
} from '@/data/bulletins';
import bulletinDataRaw from '@/data/bulletins_data.json';
import liturgicalSchedule from '@/data/liturgical_schedule.json';
import { visibleContent } from '@/data/visible-content';

const bulletinData = visibleContent(
    (bulletinDataRaw as { bulletins: BulletinCMS[] }).bulletins
);

const CATEGORY_MAP = [
    { key: 'mass_reconciliation_times', label: 'Mass & Reconciliation' },
    { key: 'adoration_times', label: 'Adoration' },
    { key: 'announcements', label: 'Announcements' },
    { key: 'message_from_fr_mark', label: 'A Message from Fr. Mark' },
    { key: 'new_parishioners', label: 'New Parishioners' },
    { key: 'mass_intentions', label: 'Mass Intentions' },
    { key: 'daily_scriptures', label: 'Daily Scriptures' },
    { key: 'lectors', label: 'Lectors' },
    { key: 'ushers', label: 'Ushers' },
    { key: 'altar_servers', label: 'Altar Servers' },
    { key: 'contributions', label: 'Contributions' },
    { key: 'prayer_list', label: 'Prayer List' },
    { key: 'a_little_laugh', label: 'A Little Laugh' },
    { key: 'needs', label: 'Needs' },
    { key: 'sponsors', label: 'Sponsors' },
];

function buildBulletinForRange(start: Date, end: Date): BulletinType {
    const data = bulletinData.find(b =>
        new Date(b.startDate + 'T00:00:00').getTime() === start.getTime()
    );

    const sections = CATEGORY_MAP
        .filter(cat => data?.[cat.key] || (cat.key === 'mass_reconciliation_times' && data?.mass_times))
        .map(cat => ({
            id: cat.key,
            label: cat.label,
            content: String(
                data?.[cat.key] ||
                (cat.key === 'mass_reconciliation_times' ? data?.mass_times : "") ||
                ""
            ),
        }));

    if (!data) {
        return {
            id: formatBulletinRange(start, end),
            week: formatBulletinRange(start, end),
            startDate: start,
            endDate: end,
            pdfUrl: undefined,
            sections: [],
            hasContent: false,
        };
    }

    return {
        id: formatBulletinRange(start, end),
        week: formatBulletinRange(start, end),
        startDate: start,
        endDate: end,
        pdfUrl: data.pdfUrl || getPdfUrlForWeek(start),
        sections: sections,
        hasContent: sections.length > 0,
    };
}

export default function Bulletin() {
    const currentRange = getCurrentWeekRange();
    const currentBulletin = buildBulletinForRange(currentRange.start, currentRange.end);
    const currentDate = formatDateKey(new Date());
    const upcomingSchedules = (liturgicalSchedule.schedules ?? [])
        .filter(schedule =>
            schedule.pdfUrl &&
            schedule.endDate >= currentDate
        )
        .sort((a, b) => a.startDate.localeCompare(b.startDate))
        .slice(0, 2);

    return (
        <div className="min-h-screen flex flex-col bg-[#fbfaf6]">
            <Header />
            <div className="pt-[var(--header-height)]" />

            <main className="relative flex-grow container mx-auto px-4 py-12">
                <Link
                    href="/Bishops-Letter-for-Spanish-Mass"
                    className="bishop-letter-cta absolute right-4 top-3 z-10 inline-flex max-w-[240px] items-center justify-center gap-2 rounded-full bg-cyan-700 px-5 py-4 text-center text-sm font-bold leading-tight text-white shadow-lg transition-colors hover:bg-cyan-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300 sm:right-6 sm:top-5 sm:max-w-[270px] sm:px-6 sm:text-sm lg:max-w-[310px] lg:px-7 lg:py-5 lg:text-base"
                >
                    <FileText className="size-4 shrink-0 sm:size-5" aria-hidden="true" />
                    Check out Bishop&apos;s Letter about Spanish Mass
                </Link>
                <div className="mt-16 mb-12">
                    <div className="flex items-center gap-3 mb-4">
                        <FileText className="text-accent" size={28} />
                        <h1 className="font-serif text-5xl md:text-6xl font-bold text-primary">Parish Bulletins</h1>
                    </div>
                    <p className="text-lg text-muted-foreground max-w-2xl">
                        Stay informed with our weekly parish bulletins. View the latest announcements, mass schedules, and community events directly in your browser.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    <div className="lg:col-span-2 space-y-8">
                        <div className="flex items-center justify-between">
                            <Link
                                href="/bulletin/previous"
                                className="flex items-center gap-2 text-primary hover:text-accent transition-colors font-bold text-sm uppercase tracking-widest"
                            >
                                <ChevronLeft size={16} /> All Previous Bulletins
                            </Link>
                            <Link
                                href="/bulletin/next"
                                className="flex items-center gap-2 text-primary hover:text-accent transition-colors font-bold text-sm uppercase tracking-widest"
                            >
                                Next Week's Bulletin <ChevronRight size={16} />
                            </Link>
                        </div>

                        <BulletinView
                            bulletin={currentBulletin}
                            title="This Week's Bulletin"
                            subtitle="Current Week"
                            schedulePdfs={upcomingSchedules}
                            hideSectionsWithoutPdf
                        />
                    </div>

                    <div className="space-y-8">
                        <Card className="p-8 border-none shadow-lg bg-primary text-white rounded-[2rem] relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <FileText size={80} />
                            </div>
                            <h3 className="font-serif text-2xl font-bold mb-6 relative z-10">Questions?</h3>
                            <div className="space-y-4 relative z-10">
                                <div>
                                    <p className="font-bold">{defaultContactInfo.name}</p>
                                    <p className="text-xs text-white/60 uppercase tracking-widest">{defaultContactInfo.title}</p>
                                </div>
                                <div className="pt-4 border-t border-white/10 space-y-3">
                                    <a
                                        href={`tel:${defaultContactInfo.phone.replace(/\D/g, '')}`}
                                        className="flex items-center gap-3 text-sm hover:text-accent transition-colors"
                                    >
                                        <Phone size={16} /> {defaultContactInfo.phone}
                                    </a>
                                    <a
                                        href={`mailto:${defaultContactInfo.email}`}
                                        className="flex items-center gap-3 text-sm hover:text-accent transition-colors"
                                    >
                                        <Mail size={16} /> {defaultContactInfo.email}
                                    </a>
                                </div>
                            </div>
                        </Card>

                        <Card className="p-8 border border-primary/12 rounded-[2rem] shadow-sm bg-white">
                            <h3 className="font-serif text-xl font-bold text-primary mb-4">About Our Bulletins</h3>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Our weekly bulletins contain important announcements, mass schedules, community news, and spiritual reflections. View the PDF to read all sections or use the filters to focus on specific content.
                            </p>
                        </Card>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
