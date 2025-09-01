import nandhana from '@/assets/team/nandhana.png'
import harshan from '@/assets/team/harshan.jpg'
import aswin from '@/assets/team/aswin.jpg'
import hkr from '@/assets/team/hkr.jpg'
import joel from '@/assets/team/joel.jpg'
import vishnu from '@/assets/team/vishnu.jpg'
import anandittha from '@/assets/team/anandittha.jpg'

export type Person = { name: string; role?: string; photo?: string; link?: string; rollNo?: string }
export type AboutData = {
  socialInitiative?: boolean
  byline?: string
  bylineTa?: string
  missionBody?: string
  credits?: {
    boardMembers?: Person[]
    developer?: Person
    team?: Person[]
    // legacy
    developers?: Person[]
  }
}

const aboutData: AboutData = {
  socialInitiative: true,
  byline: 'An initiative by 2023 batch B.Com CA A Section of GRD SCIB.',
  bylineTa: '2023 ஆம் ஆண்டு B.Com CA A பிரிவு மேற்கொண்ட முன்முயற்சி, GRD SCIB',
  missionBody:
    "Edubloom is a student-led social initiative from GRD SCIB to make school communication, attendance, and updates more accessible for specially-abled students' parents and staff.",
  credits: {
    boardMembers: [
      { name: 'Nandhana Sunil', role: 'Board Member', photo: nandhana, link: '#', rollNo: '23BCC032' },
      { name: 'Aswin S.', role: 'Board Member', photo: aswin, link: '#', rollNo: '23BCC007' },
       { name: 'Anandhithaa P', role: 'Team', photo: anandittha, link: '#', rollNo: '23BCC005' },
        { name: 'Harshan', role: 'Team', photo: harshan, link: '#', rollNo: '23BCC018' },
    ],
    developer: { name: 'G. Harikrishna', role: 'App Developer', photo: hkr, link: '#', rollNo: '24BCC013' },
    team: [
      { name: 'Joel Fredrick', role: 'Team', photo: joel, link: '#', rollNo: '23BCC022' },
      { name: 'Vishnu Narayana', role: 'Team', photo: vishnu, link: '#', rollNo: '23BCC055' }
    ],
  },
}

export default aboutData
