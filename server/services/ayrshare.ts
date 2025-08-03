import { z } from "zod";

const AYRSHARE_API_KEY = process.env.AYRSHARE_API_KEY || process.env.AYRSHARE_KEY || "";
const AYRSHARE_BASE_URL = "https://app.ayrshare.com/api";

// Response schemas
const AyrsharePostResponseSchema = z.object({
  status: z.string(),
  id: z.string().optional(),
  postIds: z.array(z.object({
    platform: z.string(),
    postId: z.string(),
  })).optional(),
  errors: z.array(z.object({
    platform: z.string(),
    error: z.string(),
  })).optional(),
});

const AyrshareAnalyticsResponseSchema = z.object({
  status: z.string(),
  analytics: z.array(z.object({
    platform: z.string(),
    postId: z.string(),
    likes: z.number().optional(),
    shares: z.number().optional(),
    comments: z.number().optional(),
    reach: z.number().optional(),
    impressions: z.number().optional(),
  })).optional(),
});

const AyrshareHistoryResponseSchema = z.object({
  status: z.string(),
  posts: z.array(z.object({
    id: z.string(),
    platform: z.string(),
    post: z.string(),
    postDate: z.string(),
    likes: z.number().optional(),
    shares: z.number().optional(),
    comments: z.number().optional(),
  })).optional(),
});

const AyrshareUploadResponseSchema = z.object({
  status: z.string(),
  mediaId: z.string().optional(),
  url: z.string().optional(),
});

export type AyrsharePostResponse = z.infer<typeof AyrsharePostResponseSchema>;
export type AyrshareAnalyticsResponse = z.infer<typeof AyrshareAnalyticsResponseSchema>;
export type AyrshareHistoryResponse = z.infer<typeof AyrshareHistoryResponseSchema>;
export type AyrshareUploadResponse = z.infer<typeof AyrshareUploadResponseSchema>;

class AyrshareService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = AYRSHARE_API_KEY;
    this.baseUrl = AYRSHARE_BASE_URL;
    
    if (!this.apiKey) {
      console.warn("Ayrshare API key not found. Please set AYRSHARE_API_KEY environment variable.");
    }
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    if (!this.apiKey) {
      throw new Error("Ayrshare API key not configured");
    }

    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Ayrshare API error (${response.status}): ${errorText}`);
    }

    return response.json();
  }

  // Create a social media post
  async createPost(data: {
    post: string;
    platforms: string[];
    mediaUrls?: string[];
    scheduleDate?: string;
    profileKey?: string;
  }): Promise<AyrsharePostResponse> {
    const payload: any = {
      post: data.post,
      platforms: data.platforms,
    };

    if (data.mediaUrls && data.mediaUrls.length > 0) {
      payload.mediaUrls = data.mediaUrls;
    }

    if (data.scheduleDate) {
      payload.scheduleDate = data.scheduleDate;
    }

    if (data.profileKey) {
      payload.profileKey = data.profileKey;
    }

    const response = await this.makeRequest('/post', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    return AyrsharePostResponseSchema.parse(response);
  }

  // Get analytics for posts
  async getAnalytics(options: {
    platforms?: string[];
    lastDays?: number;
    profileKey?: string;
  } = {}): Promise<AyrshareAnalyticsResponse> {
    const params = new URLSearchParams();
    
    if (options.platforms && options.platforms.length > 0) {
      params.append('platforms', options.platforms.join(','));
    }
    
    if (options.lastDays) {
      params.append('lastDays', options.lastDays.toString());
    }
    
    if (options.profileKey) {
      params.append('profileKey', options.profileKey);
    }

    const query = params.toString();
    const endpoint = query ? `/analytics?${query}` : '/analytics';
    
    const response = await this.makeRequest(endpoint);
    return AyrshareAnalyticsResponseSchema.parse(response);
  }

  // Get post history
  async getHistory(options: {
    platform?: string;
    lastDays?: number;
    profileKey?: string;
  } = {}): Promise<AyrshareHistoryResponse> {
    const params = new URLSearchParams();
    
    if (options.platform) {
      params.append('platform', options.platform);
    }
    
    if (options.lastDays) {
      params.append('lastDays', options.lastDays.toString());
    }
    
    if (options.profileKey) {
      params.append('profileKey', options.profileKey);
    }

    const query = params.toString();
    const endpoint = query ? `/history?${query}` : '/history';
    
    const response = await this.makeRequest(endpoint);
    return AyrshareHistoryResponseSchema.parse(response);
  }

  // Upload media
  async uploadMedia(file: {
    buffer: Buffer;
    originalName: string;
    mimeType: string;
  }): Promise<AyrshareUploadResponse> {
    const formData = new FormData();
    const blob = new Blob([file.buffer], { type: file.mimeType });
    formData.append('file', blob, file.originalName);

    const response = await fetch(`${this.baseUrl}/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Ayrshare upload error (${response.status}): ${errorText}`);
    }

    const result = await response.json();
    return AyrshareUploadResponseSchema.parse(result);
  }

  // Delete a post
  async deletePost(data: {
    id: string;
    platforms?: string[];
    profileKey?: string;
  }) {
    const payload: any = {
      id: data.id,
    };

    if (data.platforms && data.platforms.length > 0) {
      payload.platforms = data.platforms;
    }

    if (data.profileKey) {
      payload.profileKey = data.profileKey;
    }

    return this.makeRequest('/delete', {
      method: 'DELETE',
      body: JSON.stringify(payload),
    });
  }

  // Create a profile
  async createProfile(data: {
    title: string;
    platforms?: string[];
  }) {
    return this.makeRequest('/profiles', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Get profiles
  async getProfiles() {
    return this.makeRequest('/profiles');
  }

  // Delete a profile
  async deleteProfile(profileKey: string) {
    return this.makeRequest('/profiles', {
      method: 'DELETE',
      body: JSON.stringify({ profileKey }),
    });
  }
}

export const ayrshareService = new AyrshareService();
