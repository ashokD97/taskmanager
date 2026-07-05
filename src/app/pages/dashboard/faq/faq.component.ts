import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

interface FaqItem {
  question: string;
  answer: string;
  image?: string;
  videoUrl?: string;
  safeVideoUrl?: SafeResourceUrl;
  expanded?: boolean;
}

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './faq.component.html',
  styleUrl: './faq.component.scss',
})
export class FaqComponent implements OnInit {
  searchText: string = '';

  faqs: FaqItem[] = [
    {
      question:
        'How to add shifts(Morning/Afternoon/Evening/Full day/24 hours/etc) in my portal?',
      answer:
        'Go to Pricing & Offers > Standard Pricing > Add New Slot(Day/week/month/quarter/half year/ year). This can be added as Reversed & Unreserved both.',
      image: 'images/faq/add_slot.png',
      expanded: true,
    },
    {
      question: 'How to add student information as per their seat in portal?',
      answer:
        'Go to Seatings > Select Reserved / Unreserved > New > Member Name, Phone Number, Start date, End date, Shift, Fee paid, Online/Cash.',
      image: 'images/faq/q2.png',
    },
    {
      question:
        'If any student pay fee via mywebsite mobile app, where I would see that payment?',
      answer:
        'Once a student has booked their seat via app, All details will be auto populated in the portal as per the seat he has selected while booking and nothing else is required from owner.',
    },
    {
      question: 'How to change seats of Students?',
      answer:
        'There are 2 ways to change seats:\n\n1. Student can change seats via mobile app (They can only select seats which are empty).\n2. Owner: Go to Seatings > Change seat > Enter student name/phone > Seat to be changed.',
      image: 'images/faq/q4.png',
    },
    {
      question:
        'Can I restrict seat change by students in my library? As an owner I want to keep the control.',
      answer:
        'Yes you can. Go to Manage features > Seat change set to disable.',
    },
    {
      question:
        'If a student has paid partial fee and remaining fee he will pay in few days, where can I record this information?',
      answer:
        'There is a dedicated notes section for this. Go to Seatings > Select a seat > Notes. Enter the information which you want to save as notes here and it will be visible in "Notes" section in portal.\n\nYou can also add general Notes irrespective of any seat/subscription.',
    },
    {
      question: 'How to renew the subscription of a student?',
      answer:
        'Go to Seatings > Select Seat > Renew. Just update the subscription end date and payment received.',
    },
    {
      question: 'How to run discount in my Library for specific duration?',
      answer:
        'Go to Pricing & Offers > Start Discount > Select Discount % > Maximum Discount Limit > Enable and Save changes.',
      image: 'images/faq/q8.png',
    },
    {
      question: 'Do I get a summary of all features available in the portal?',
      answer:
        'There is a dedicated "All Features" section where you can view and navigate all features available in the portal.',
      image: 'images/faq/q9.png',
    },
    {
      question: 'How to check my Payments?',
      answer:
        'Go to Payments > Select Duration (Today/Yesterday/Last 7 days/Custom) to view graphical and details view of your payments.',
      image: 'images/faq/q10.png',
    },
    {
      question: 'How to check how much payment received via cash/online/App?',
      answer:
        'Go to Payments > Select duration. You will get a details and graphical view with payment breakup as App, Cash, Online.',
    },
    {
      question: 'Can I collect payment in cash while using this software?',
      answer:
        'Yes you can collect payment via cash/UPI or any other method. You just need to save entry accordingly to maintain your revenue breakup.',
    },
    {
      question:
        'Will I get to know how many students subscription is about to expire in next 3 days?',
      answer:
        'Yes you will receive a summary of these subscriptions on Dashboard for quick view.',
      image: 'images/faq/q13.png',
    },
    {
      question:
        'How will I receive new and existing students enquiry regarding my Library?',
      answer:
        'Students get an option to "Chat with owner" on Mobile app for any query related to the library and subscriptions. These will be received directly on Owner’s whatsapp.',
    },
    {
      question: 'How this software will help me attract more new admissions?',
      answer:
        'Students can give ratings and submit review for your Library which will be visible to all students in your area using mywebsite App. This will increase confidence and attract new admissions.',
    },
    {
      question:
        'How to get list of students which were my students but not active with us anymore?',
      answer:
        'Go to Subscriptions > Filter Active/Expiring/Expired to get list of students as per their status. You get a View on Dashboard as well for quick reference.',
    },
    {
      question:
        'I have purchased mywebsite’s QR Access machine. How to view attendance of members?',
      answer:
        'There is a dedicated Attendance Section in portal for all information related to Attendance. Go to Attendance > Activity Overview > Check-in per hour.',
      image: 'images/faq/q17.png',
    },
    {
      question: 'What is benefit of marking attendance to students?',
      answer:
        'Students get a Attendance View on the Mobile App where they can track their complete attendance.',
    },
    {
      question:
        'Few Students do not have a mobile phone, How can I provide them entry?',
      answer:
        'Go to Attendance > Control center > Member QR. Using this you can generate the physical QR code which can be used by students.',
      image: 'images/faq/q19.png',
    },
    {
      question:
        'Can student share their Qr code with other students for entry?',
      answer:
        'Sharing is blocked by No Screenshot possible and also QR refresh every 1 minute.',
    },
    {
      question:
        'I have few corner seats/premium seats for which I want to set different price, how can I do that?',
      answer:
        'Go to Pricing & offers > Premium Seats > define premium seat > Select Seat, Add a tag, Tag color, Select Slot & Set price of your choice. Now all the seats which you have selected will show that tag and your price will be visible on this while booking.',
      image: 'images/faq/q20.png',
    },
    {
      question: 'Will student able to see the premium vs Standard seat price?',
      answer:
        'Yes on Mobile app, While selecting the seat student see the tag and price changes accordingly.',
    },
    {
      question: 'How can student view my seat layout without visiting library?',
      answer:
        'Students can book seat from home without visiting library. They get a 3-D seat layout of your library specifically created for your library as per your seating structure. Contact us to create that for you.',
    },
    {
      question: 'Do we as an owner also get to see that 3-d seat layout?',
      answer: 'Yes, Go to Seatings > View Seat layout.',
      image: 'images/faq/q22.png',
    },
    {
      question: 'Can I Manage multiple libraries from same portal?',
      answer:
        'Yes you can create and manage multiple libraries from same portal for better segregation of revenue and payments. Go to Dashboard > Switch Business.',
    },
    {
      question:
        'I have Printer for which I collect payment from my students. Can I integrate my setup with this portal?',
      answer:
        'Yes. If you have a printer, Go to Printers > Print Service Configure > Enable Service > Set price for B&W and Colour. Student will now be able to upload document via app, pay online and you will receive notification here for printouts. Simply print and give it to them. No need to collect cash for such transactions.',
    },
    {
      question:
        'Can I create separate account for my receptionist that too with limited permissions?',
      answer:
        'Yes you can contact us for Admin and Receptionist account with limited permissions.',
    },
    {
      question:
        'If a student paid for Morning shift while try to enter in Evening shift, Can I block that student?',
      answer:
        'Yes that’s a unique feature of mywebsite’s QR scanner machine which integrate with magnetic lock to allow only authorized students as per their shift. Students outside of their shift will be blocked. If not enabled by default, go Manage Features > Enable Strict Enforcement.',
      image: 'images/faq/q26.png',
    },
  ];

  constructor(private sanitizer: DomSanitizer) {}

  ngOnInit() {
    this.faqs.forEach((faq) => {
      if (faq.videoUrl) {
        faq.safeVideoUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
          faq.videoUrl,
        );
      }
    });
  }

  get filteredFaqs() {
    if (!this.searchText) {
      return this.faqs;
    }
    const search = this.searchText.toLowerCase();
    return this.faqs.filter(
      (faq) =>
        faq.question.toLowerCase().includes(search) ||
        faq.answer.toLowerCase().includes(search),
    );
  }

  toggleFaq(index: number) {
    const item = this.filteredFaqs[index];
    item.expanded = !item.expanded;
  }
}
