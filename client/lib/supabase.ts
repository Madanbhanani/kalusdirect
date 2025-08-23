import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://bpcnxmmgfidhmiiskpar.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwY254bW1nZmlkaG1paXNrcGFyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ5NzkzODIsImV4cCI6MjA3MDU1NTM4Mn0.54uqMJfbtEjH_-zbXVK0SD3szF6iLnA4eir5Bwe8Y4w";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Register function
// export async function registerUser(
//   email: string,
//   password: string,
//   packageType: string,
// ) {
//   try {
//     // For test accounts, skip Supabase and return success
//     if (email === "111" && password === "111") {
//       return {
//         user: {
//           id: "test_user_111",
//           email: "111",
//           package: packageType,
//         },
//         error: null,
//       };
//     }

//     // Sign up the user

//     // CHECK EMAILS IN USERS TABLE IF EXIST THEN SHOW MESSAGE USER ALREADY EXIST OTHR WISE RUN THE FOLLOWING REGISTER CODE




//     const {
//       data: { user },
//       error,
//     } = await supabase.auth.signUp({
//       email,
//       password,
//     });

//     if (error) {
//       throw error;
//     }

//     if (!user) {
//       throw new Error("No user returned from signup");
//     }

//     // Store package info in localStorage for now (since database table may not exist)
//     localStorage.setItem(`user_package_${user.id}`, packageType);

//     return { user, error: null };
//   } catch (error) {
//     return { user: null, error };
//   }
// }


// Register function
export async function registerUser(
  userttype:"customer" | "craftman",
  email: string,
  password: string,
  packageType: string,
  firstName: string,
  lastName: string,
  companyName?: string,
  kvkNumber?: string,
  phone?: string,
  vatNumber?: string,
  workArea?: string,
  specialization?: string,
  address?: string,
  city?: string,
  houseNumber?: string,
  postalCode?: string,
  isBusinessAccount?: boolean,
  dateOfBirth?: string,
  communicationPreference?: string,
  privacyConsent?: boolean,
  marketingConsent?: boolean,
) {
  try {
    // ✅ Step 0: Test user shortcut
    if (email === "111" && password === "111") {
      return {
        user: {
          id: "test_user_111",
          email: "111",
          package: packageType,
        },
        error: null,
      };
    }

    // ✅ Step 1: Check if email already exists in `profiles` table
    const { data: existingUser, error: existingUserError } = await supabase
      .from("profiles")
      .select("email")
      .eq("email", email)
      .single();

    if (existingUser) {
      return {
        user: null,
        error: { message: "User already exists with this email." },
      };
    }

    if (existingUserError && existingUserError.code !== "PGRST116") {
      return {
        user: null,
        error: { message: existingUserError.message },
      };
    }

    // ✅ Step 2: Sign up the user in Supabase Auth
    const {
      data: { user },
      error: signUpError,
    } = await supabase.auth.signUp({
      email,
      password,
    });

    if (signUpError) {
      return { user: null, error: signUpError };
    }

    if (!user) {
      throw new Error("No user returned from signup");
    }

    // ✅ Step 3: Save user info in profiles table
    const { error: profileInsertError } = await supabase
      .from("profiles")
      .insert([
        {
          id: user.id, // same as auth.users ID
          email: user.email,
          package: packageType, // custom field
          city: city || '',
          phone: phone || '',
          firstName: firstName,
          lastname: lastName,
          houseNumber: houseNumber || '',
          postalCode: postalCode || '',
          vatNumber: vatNumber || '',
          isBusinessAccount: isBusinessAccount || false,
          dateOfBirth: dateOfBirth || '',
          communicationPreference: communicationPreference || 'email',
          kvkNumber: kvkNumber || '',
          privacyConsent: privacyConsent || false,
          marketingConsent: marketingConsent || false,
          user_type: userttype,
          companyName: companyName || '',
          workArea: workArea || '',
          specialization: specialization || '',
          address: address || ''
        },
      ]);

    if (profileInsertError) {
      return {
        user: null,
        error: {
          message: `Signup succeeded, but saving profile failed: ${profileInsertError.message}`,
        },
      };
    }

    // ✅ Step 4: Create initial subscription record
    if (userttype === 'craftman') {
      const { error: subscriptionError } = await supabase
        .from('subscriptions')
        .insert([
          {
            user_id: user.id,
            plan_name: packageType,
            plan_price: packageType === 'free' ? 0 : packageType === 'professional' ? 50 : 100,
            commission_rate: packageType === 'free' ? 15.0 : packageType === 'professional' ? 7.5 : 5.0
          }
        ]);

      if (subscriptionError) {
        console.warn('Failed to create subscription record:', subscriptionError);
      }

      // Create initial craftsman stats
      const { error: statsError } = await supabase
        .from('craftsman_stats')
        .insert([
          {
            user_id: user.id,
            active_offers: 0,
            monthly_earnings: 0,
            rating: 0,
            total_jobs_completed: 0
          }
        ]);

      if (statsError) {
        console.warn('Failed to create stats record:', statsError);
      }
    }

    return { user, error: null };
  } catch (error) {
    return { user: null, error };
  }
}

// Helper functions for craftsman data management
export async function getUserProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  
  return { data, error };
}

export async function updateUserProfile(userId: string, updates: any) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();
  
  return { data, error };
}

export async function getUserSubscription(userId: string) {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'active')
    .single();
  
  return { data, error };
}

export async function updateSubscription(userId: string, planName: string) {
  const planPrice = planName === 'free' ? 0 : planName === 'professional' ? 50 : 100;
  const commissionRate = planName === 'free' ? 15.0 : planName === 'professional' ? 7.5 : 5.0;
  
  const { data, error } = await supabase
    .from('subscriptions')
    .update({
      plan_name: planName,
      plan_price: planPrice,
      commission_rate: commissionRate,
      updated_at: new Date().toISOString()
    })
    .eq('user_id', userId)
    .eq('status', 'active')
    .select()
    .single();
  
  return { data, error };
}

export async function getCraftsmanStats(userId: string) {
  const { data, error } = await supabase
    .from('craftsman_stats')
    .select('*')
    .eq('user_id', userId)
    .single();
  
  return { data, error };
}

export async function updateCraftsmanStats(userId: string, updates: any) {
  const { data, error } = await supabase
    .from('craftsman_stats')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('user_id', userId)
    .select()
    .single();
  
  return { data, error };
}

export async function getPendingInvoices(userId: string) {
  const { data, error } = await supabase
    .from('pending_invoices')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  
  return { data, error };
}

export async function addPendingInvoice(userId: string, invoiceData: any) {
  const { data, error } = await supabase
    .from('pending_invoices')
    .insert([{
      user_id: userId,
      ...invoiceData
    }])
    .select()
    .single();
  
  return { data, error };
}

// File upload functions
export async function uploadProfilePicture(userId: string, file: File) {
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/profile-${Date.now()}.${fileExt}`;
  
  const { data, error } = await supabase.storage
    .from('profile-pictures')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: true
    });
  
  if (error) return { data: null, error };
  
  const { data: { publicUrl } } = supabase.storage
    .from('profile-pictures')
    .getPublicUrl(fileName);
  
  return { data: { path: fileName, url: publicUrl }, error: null };
}

export async function uploadPortfolioImage(userId: string, file: File, index: number) {
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/portfolio-${index}-${Date.now()}.${fileExt}`;
  
  const { data, error } = await supabase.storage
    .from('portfolio-images')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: true
    });
  
  if (error) return { data: null, error };
  
  const { data: { publicUrl } } = supabase.storage
    .from('portfolio-images')
    .getPublicUrl(fileName);
  
  return { data: { path: fileName, url: publicUrl }, error: null };
}

export async function deleteStorageFile(bucket: string, path: string) {
  const { error } = await supabase.storage
    .from(bucket)
    .remove([path]);
  
  return { error };
}
