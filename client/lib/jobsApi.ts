import { supabase } from './supabase';

export interface JobData {
  title: string;
  category: string;
  description: string;
  urgency: string;
  use_business_address: boolean;
  job_address?: string;
  job_city?: string;
  job_postal_code?: string;
  job_location_notes?: string;
  budget_min?: string;
  budget_max?: string;
  budget_type: string;
  start_date?: string;
  deadline?: string;
  estimated_duration?: string;
  images: string[];
  materials_included: boolean;
  materials_details?: string;
  additional_requirements?: string;
  preferred_contact: string;
  allow_viewings: boolean;
  max_quotes: string;
  accept_terms: boolean;
  accept_marketing: boolean;
  posted_by?: string;
  location?: string;
}

export async function createJob(jobData: JobData) {
  try {
    // Transform the data to match the database schema
    const transformedData = {
      title: jobData.title,
      category: jobData.category,
      description: jobData.description,
      urgency: jobData.urgency,
      use_business_address: jobData.use_business_address,
      job_address: jobData.job_address,
      job_city: jobData.job_city,
      job_postal_code: jobData.job_postal_code,
      job_location_notes: jobData.job_location_notes,
      budget_min: jobData.budget_min ? parseFloat(jobData.budget_min) : null,
      budget_max: jobData.budget_max ? parseFloat(jobData.budget_max) : null,
      budget_type: jobData.budget_type,
      start_date: jobData.start_date ? new Date(jobData.start_date).toISOString().split('T')[0] : null,
      deadline: jobData.deadline ? new Date(jobData.deadline).toISOString().split('T')[0] : null,
      estimated_duration: jobData.estimated_duration,
      images: jobData.images,
      materials_included: jobData.materials_included,
      materials_details: jobData.materials_details,
      additional_requirements: jobData.additional_requirements,
      preferred_contact: jobData.preferred_contact,
      allow_viewings: jobData.allow_viewings,
      max_quotes: parseInt(jobData.max_quotes),
      accept_terms: jobData.accept_terms,
      accept_marketing: jobData.accept_marketing,
      posted_by: jobData.posted_by,
      location: jobData.location,
      status: 'active',
      quotes_received: 0,
      views: 0
    };

    const { data, error } = await supabase
      .from('jobs')
      .insert([transformedData])
      .select();

    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }

    return { data: data[0], error: null };
  } catch (error) {
    console.error('Error creating job:', error);
    return { data: null, error };
  }
}

export async function getJobs() {
  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return { data, error: null };
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return { data: null, error };
  }
}

export async function getJobById(id: string) {
  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      throw error;
    }

    return { data, error: null };
  } catch (error) {
    console.error('Error fetching job:', error);
    return { data: null, error };
  }
}


export async function updateJob(id: string, jobData: Partial<JobData>) {
  try {
    // Transform the data to match the database schema
    const transformedData: any = {};
    
    if (jobData.title) transformedData.title = jobData.title;
    if (jobData.category) transformedData.category = jobData.category;
    if (jobData.description) transformedData.description = jobData.description;
    if (jobData.urgency) transformedData.urgency = jobData.urgency;
    if (jobData.use_business_address !== undefined) transformedData.use_business_address = jobData.use_business_address;
    if (jobData.job_address) transformedData.job_address = jobData.job_address;
    if (jobData.job_city) transformedData.job_city = jobData.job_city;
    if (jobData.job_postal_code) transformedData.job_postal_code = jobData.job_postal_code;
    if (jobData.job_location_notes) transformedData.job_location_notes = jobData.job_location_notes;
    if (jobData.budget_min) transformedData.budget_min = parseFloat(jobData.budget_min);
    if (jobData.budget_max) transformedData.budget_max = parseFloat(jobData.budget_max);
    if (jobData.budget_type) transformedData.budget_type = jobData.budget_type;
    if (jobData.start_date) transformedData.start_date = new Date(jobData.start_date).toISOString().split('T')[0];
    if (jobData.deadline) transformedData.deadline = new Date(jobData.deadline).toISOString().split('T')[0];
    if (jobData.estimated_duration) transformedData.estimated_duration = jobData.estimated_duration;
    if (jobData.images) transformedData.images = jobData.images;
    if (jobData.materials_included !== undefined) transformedData.materials_included = jobData.materials_included;
    if (jobData.materials_details) transformedData.materials_details = jobData.materials_details;
    if (jobData.additional_requirements) transformedData.additional_requirements = jobData.additional_requirements;
    if (jobData.preferred_contact) transformedData.preferred_contact = jobData.preferred_contact;
    if (jobData.allow_viewings !== undefined) transformedData.allow_viewings = jobData.allow_viewings;
    if (jobData.max_quotes) transformedData.max_quotes = parseInt(jobData.max_quotes);
    if (jobData.accept_terms !== undefined) transformedData.accept_terms = jobData.accept_terms;
    if (jobData.accept_marketing !== undefined) transformedData.accept_marketing = jobData.accept_marketing;
    if (jobData.location) transformedData.location = jobData.location;

    const { data, error } = await supabase
      .from('jobs')
      .update(transformedData)
      .eq('id', id)
      .select();

    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }

    return { data: data[0], error: null };
  } catch (error) {
    console.error('Error updating job:', error);
    return { data: null, error };
  }
}

export async function deleteJob(id: string) {
  try {
    const { error } = await supabase
      .from('jobs')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }

    return { error: null };
  } catch (error) {
    console.error('Error deleting job:', error);
    return { error };
  }
}

export async function getJobsByUser(userId: string) {
  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return { data, error: null };
  } catch (error) {
    console.error('Error fetching user jobs:', error);
    return { data: null, error };
  }
}

