import React from 'react'
import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-4">Kraftshala — Forms Testing Demo</h1>
      <p className="mb-4">This demo contains the forms needed for the functional & usability testing assignment.</p>
      <div className="space-x-3">
        <Link to="/contact" className="px-4 py-2 bg-indigo-600 text-white rounded">Get in touch</Link>
        <Link to="/apply" className="px-4 py-2 bg-orange-500 text-white rounded">Apply Now</Link>
      </div>
    </div>
  )
}
