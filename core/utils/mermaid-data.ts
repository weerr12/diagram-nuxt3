
export interface MermaidDiagram {
    id: string;
    chart: string;
    title: string;
    diagram: string;
}

export const mockMermaidDiagrams: MermaidDiagram[] = [
    {
        id: "1",
        chart: `sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant Database

    User->>Frontend: Enters login identifier and password
    Frontend->>Backend: POST /api/v1/auth/login with credentials
    Backend->>Database: Finds user by email or phone_number
    alt User not found
        Database-->>Backend: Returns null
        Backend-->>Frontend: 401 Unauthorized
        Frontend-->>User: Displays "Invalid credentials" error
    else User found
        Database-->>Backend: Returns user record (with password hash)
        Backend->>Backend: Compares provided password with stored hash
        alt Password does not match
            Backend-->>Frontend: 401 Unauthorized
            Frontend-->>User: Displays "Invalid credentials" error
        else Password matches
            Backend->>Backend: Checks if account_status is 'active'
            alt Account not active
                Backend-->>Frontend: 403 Forbidden
                Frontend-->>User: Displays "Account not verified or is inactive"
            else Account is active
                Backend->>Backend: Generates short-lived Access Token (JWT)
                Backend->>Backend: Generates long-lived Refresh Token
                Backend-->>Frontend: 200 OK with Access and Refresh Tokens
                Frontend->>Frontend: Securely stores tokens
                Frontend->>Frontend: Redirects user to dashboard
                Frontend-->>User: Displays user dashboard
            end
        end
    end`,
        title: "Simple Decision Diagram",
        diagram: "flowchart",
    },
];
