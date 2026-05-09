import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://iojjtkwzgkasrshmhhde.supabase.co'
const supabaseKey = 'sb_publishable_ZzKwWOw5A_AqB-QIor-N7A_u0xZeNyE'
const supabase = createClient(supabaseUrl, supabaseKey)

async function test() {
  const { data, error } = await supabase.auth.signUp({
    email: 'testnode999@gmail.com',
    password: 'password123',
    options: {
      data: {
        full_name: 'Node Test'
      }
    }
  })
  
  if (error) {
    console.error('ERROR:', error)
  } else {
    console.log('SUCCESS:', data)
  }
}

test()
